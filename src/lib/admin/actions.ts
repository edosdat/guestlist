"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { TAGS } from "@/lib/data";
import type { Transposition } from "@/lib/supabase/types";
import { adminClient } from "./auth";
import { parisLocalToIso, slugify, youtubeIdFrom } from "./utils";

export type ActionResult = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Valeurs saisies, renvoyées en cas d'erreur pour remplir à nouveau le formulaire */
  values?: Record<string, string>;
};

function fail(e: unknown): ActionResult {
  const message = e instanceof Error ? e.message : "L'enregistrement a échoué.";
  return { ok: false, message };
}

function str(fd: FormData, key: string) {
  return String(fd.get(key) ?? "").trim();
}

function done(tags: string[], message: string): ActionResult {
  tags.forEach((t) => updateTag(t));
  refresh();
  return { ok: true, message };
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

export async function saveGig(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const id = str(fd, "id");
    const errors: Record<string, string> = {};
    const venue = str(fd, "venue");
    const day = str(fd, "day");
    const time = str(fd, "time") || "20:30";
    if (!venue) errors.venue = "Indiquez le lieu.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) errors.day = "Indiquez la date.";
    if (Object.keys(errors).length) return { ok: false, message: "Certains champs sont à corriger.", errors };

    const row = {
      venue,
      city: str(fd, "city") || null,
      description: str(fd, "description") || null,
      date: parisLocalToIso(day, time),
      is_solidarity: fd.get("is_solidarity") === "on",
      seeking_guests: fd.get("seeking_guests") === "on",
      published: fd.get("published") === "on",
    };
    const { error } = id ? await db.from("gigs").update(row).eq("id", id) : await db.from("gigs").insert(row);
    if (error) throw new Error(error.message);
    return done([TAGS.gigs], id ? "Date enregistrée." : "Date ajoutée.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteGig(id: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from("gigs").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return done([TAGS.gigs], "Date supprimée.");
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Candidatures et booking
// ---------------------------------------------------------------------------

type Inbox = "guest_applications" | "booking_requests";

export async function setStatus(table: Inbox, id: string, status: "nouveau" | "traité"): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from(table).update({ status }).eq("id", id);
    if (error) throw new Error(error.message);
    refresh();
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteInboxItem(table: Inbox, id: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from(table).delete().eq("id", id);
    if (error) throw new Error(error.message);
    refresh();
    return { ok: true, message: "Supprimé." };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Morceaux
// ---------------------------------------------------------------------------

export async function saveSong(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  let createdId: string | null = null;
  try {
    const db = await adminClient();
    const id = str(fd, "id");
    const title = str(fd, "title");
    const errors: Record<string, string> = {};
    if (!title) errors.title = "Indiquez le titre.";
    const slug = slugify(str(fd, "slug") || title);
    if (!slug) errors.slug = "Adresse invalide.";
    const youtubeRaw = str(fd, "youtube");
    const youtube_id = youtubeRaw ? youtubeIdFrom(youtubeRaw) : null;
    if (youtubeRaw && !youtube_id) errors.youtube = "Lien YouTube non reconnu. Collez l'adresse de la vidéo.";
    const tempoRaw = str(fd, "tempo");
    const tempo = tempoRaw ? Number(tempoRaw) : null;
    if (tempoRaw && (!Number.isInteger(tempo) || tempo! < 30 || tempo! > 300)) errors.tempo = "Tempo entre 30 et 300.";
    if (Object.keys(errors).length) return { ok: false, message: "Certains champs sont à corriger.", errors };

    const row = {
      title,
      slug,
      artist_original: str(fd, "artist_original") || null,
      style: str(fd, "style") || null,
      key: str(fd, "key") || null,
      tempo,
      feel: str(fd, "feel") || null,
      notes: str(fd, "notes") || null,
      youtube_id,
      published: fd.get("published") === "on",
    };
    if (id) {
      const { error } = await db.from("songs").update(row).eq("id", id);
      if (error) throw new Error(error.code === "23505" ? "Cette adresse est déjà prise par un autre morceau." : error.message);
      return done([TAGS.songs], "Morceau enregistré.");
    }
    const { data, error } = await db.from("songs").insert(row).select("id").single();
    if (error) throw new Error(error.code === "23505" ? "Un morceau a déjà cette adresse : changez le titre ou l'adresse." : error.message);
    updateTag(TAGS.songs);
    createdId = data.id;
  } catch (e) {
    return fail(e);
  }
  redirect(`/admin/morceaux/${createdId}?nouveau=1`);
}

export async function deleteSong(id: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { data: scores } = await db.from("scores").select("file_path").eq("song_id", id);
    const paths = (scores ?? []).map((s) => s.file_path).filter((p) => !p.startsWith("/") && !/^https?:/.test(p));
    if (paths.length) await db.storage.from("scores").remove(paths);
    const { error } = await db.from("songs").delete().eq("id", id);
    if (error) throw new Error(error.message);
    updateTag(TAGS.songs);
  } catch (e) {
    return fail(e);
  }
  redirect("/admin/morceaux");
}

export type SectionInput = { label: string; start_seconds: number; bars: number | null };

/** Remplace toute la structure d'un morceau (ordre = ordre du tableau). */
export async function saveSections(songId: string, sections: SectionInput[]): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const clean = sections
      .map((s) => ({
        label: s.label.trim().slice(0, 80),
        start_seconds: Math.max(0, Math.round(Number(s.start_seconds) * 10) / 10),
        bars: s.bars && s.bars > 0 ? Math.round(s.bars) : null,
      }))
      .filter((s) => s.label);
    const { error: delError } = await db.from("song_sections").delete().eq("song_id", songId);
    if (delError) throw new Error(delError.message);
    if (clean.length) {
      const { error } = await db
        .from("song_sections")
        .insert(clean.map((s, i) => ({ ...s, song_id: songId, position: i + 1 })));
      if (error) throw new Error(error.message);
    }
    return done([TAGS.songs], "Structure enregistrée.");
  } catch (e) {
    return fail(e);
  }
}

/** Enregistre une partition déjà envoyée dans le bucket « scores » par le navigateur. */
export async function addScore(songId: string, transposition: Transposition, label: string, path: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from("scores").insert({ song_id: songId, transposition, instrument_label: label, file_path: path });
    if (error) {
      await db.storage.from("scores").remove([path]);
      throw new Error(error.message);
    }
    return done([TAGS.songs], "Partition ajoutée.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteScore(id: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { data } = await db.from("scores").select("file_path").eq("id", id).single();
    const { error } = await db.from("scores").delete().eq("id", id);
    if (error) throw new Error(error.message);
    if (data && !data.file_path.startsWith("/") && !/^https?:/.test(data.file_path)) {
      await db.storage.from("scores").remove([data.file_path]);
    }
    return done([TAGS.songs], "Partition supprimée.");
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Contenus du site
// ---------------------------------------------------------------------------

export async function saveContent(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const rows = [...fd.entries()]
      .filter(([k]) => k.startsWith("content:"))
      .map(([k, v]) => ({ key: k.slice(8), value: String(v).trim() }));
    if (rows.length) {
      const { error } = await db.from("site_content").upsert(rows, { onConflict: "key" });
      if (error) throw new Error(error.message);
    }
    return done([TAGS.content], "Textes enregistrés.");
  } catch (e) {
    return fail(e);
  }
}

/** Valeur unique (média envoyé, liste de photos…). */
export async function setContentValue(key: string, value: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from("site_content").upsert({ key, value }, { onConflict: "key" });
    if (error) throw new Error(error.message);
    return done([TAGS.content], "Enregistré.");
  } catch (e) {
    return fail(e);
  }
}

export async function removeMedia(path: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    if (path) await db.storage.from("media").remove([path]);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Membres
// ---------------------------------------------------------------------------

export async function saveMember(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const id = str(fd, "id");
    const name = str(fd, "name");
    const instrument = str(fd, "instrument");
    const errors: Record<string, string> = {};
    if (!name) errors.name = "Indiquez le nom.";
    if (!instrument) errors.instrument = "Indiquez l'instrument.";
    if (Object.keys(errors).length) return { ok: false, message: "Certains champs sont à corriger.", errors };
    const row = { name, instrument, bio: str(fd, "bio") || null, photo_url: str(fd, "photo_url") || null };
    if (id) {
      const { error } = await db.from("members").update(row).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { data: last } = await db.from("members").select("position").order("position", { ascending: false }).limit(1);
      const { error } = await db.from("members").insert({ ...row, position: (last?.[0]?.position ?? 0) + 1 });
      if (error) throw new Error(error.message);
    }
    return done([TAGS.members], id ? "Membre enregistré." : "Membre ajouté.");
  } catch (e) {
    return fail(e);
  }
}

export async function deleteMember(id: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from("members").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return done([TAGS.members], "Membre supprimé.");
  } catch (e) {
    return fail(e);
  }
}

export async function moveMember(id: string, direction: -1 | 1): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { data } = await db.from("members").select("id, position").order("position");
    const list = data ?? [];
    const i = list.findIndex((m) => m.id === id);
    const j = i + direction;
    if (i < 0 || j < 0 || j >= list.length) return { ok: true };
    [list[i], list[j]] = [list[j], list[i]];
    for (const [index, m] of list.entries()) {
      const { error } = await db.from("members").update({ position: index + 1 }).eq("id", m.id);
      if (error) throw new Error(error.message);
    }
    return done([TAGS.members], "Ordre enregistré.");
  } catch (e) {
    return fail(e);
  }
}

// ---------------------------------------------------------------------------
// Mur des invités
// ---------------------------------------------------------------------------

export async function saveGuest(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const id = str(fd, "id");
    const name = str(fd, "name");
    const instrument = str(fd, "instrument");
    const playedOn = str(fd, "played_on");
    const link = str(fd, "link");
    const note = str(fd, "note");
    const errors: Record<string, string> = {};
    if (!name) errors.name = "Indiquez le nom.";
    if (!instrument) errors.instrument = "Indiquez l'instrument.";
    if (playedOn && !/^\d{4}-\d{2}-\d{2}$/.test(playedOn)) errors.played_on = "Date invalide.";
    if (link && !/^https?:\/\/\S+$/i.test(link)) errors.link = "Le lien doit commencer par https://";
    if (note.length > 280) errors.note = "280 caractères maximum.";
    if (Object.keys(errors).length) {
      const values = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string").map(([k, v]) => [k, String(v)]));
      return { ok: false, message: "Certains champs sont à corriger.", errors, values };
    }
    const row = {
      name,
      instrument,
      played_on: playedOn || null,
      venue: str(fd, "venue") || null,
      note: note || null,
      link: link || null,
      photo_url: str(fd, "photo_url") || null,
      published: fd.get("published") === "on",
    };
    const { error } = id ? await db.from("guests").update(row).eq("id", id) : await db.from("guests").insert(row);
    if (error) throw new Error(error.message);
    return done([TAGS.guests], id ? "Invité enregistré." : `${name} est sur le mur.`);
  } catch (e) {
    return fail(e);
  }
}

export async function deleteGuest(id: string): Promise<ActionResult> {
  try {
    const db = await adminClient();
    const { error } = await db.from("guests").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return done([TAGS.guests], "Invité retiré du mur.");
  } catch (e) {
    return fail(e);
  }
}
