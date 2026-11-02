import { cacheLife, cacheTag } from "next/cache";
import { demoGigs, demoSongs } from "@/content/demo";
import { band, guestsWall, home } from "@/content/site";
import { createPublicClient } from "@/lib/supabase/public";
import type { Gig, Guest, Member, Score, Song, SongSection } from "@/lib/supabase/types";

/**
 * Lectures publiques, mises en cache et étiquetées.
 * L'admin (étape 6) invalidera les étiquettes avec revalidateTag / updateTag.
 * Si Supabase est injoignable, on retombe sur les contenus locaux (src/content).
 */

export const TAGS = {
  content: "site-content",
  members: "members",
  songs: "songs",
  gigs: "gigs",
  guests: "guests",
} as const;

function warn(scope: string, error: unknown) {
  const message = typeof error === "object" && error && "message" in error ? String(error.message) : String(error);
  console.warn(`[data] ${scope} : Supabase indisponible, contenu local utilisé (${message}).`);
}

// ---------------------------------------------------------------------------
// Textes éditables
// ---------------------------------------------------------------------------

const contentFallback: Record<string, string> = {
  hero_tagline: home.tagline,
  about: band.intro,
  guests_intro: guestsWall.intro,
  guests_home_title: guestsWall.homeTitle,
};

export async function getSiteContent(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.content);
  const db = createPublicClient();
  if (!db) return contentFallback;
  const { data, error } = await db.from("site_content").select("key, value");
  if (error) {
    warn("site_content", error);
    return contentFallback;
  }
  return { ...contentFallback, ...Object.fromEntries(data.map((r) => [r.key, r.value])) };
}

// ---------------------------------------------------------------------------
// Membres
// ---------------------------------------------------------------------------

const membersFallback: Member[] = band.members.map((m, i) => ({
  id: `local-${i + 1}`,
  name: m.name,
  instrument: m.instrument,
  bio: m.bio,
  photo_url: null,
  position: i + 1,
}));

export async function getMembers(): Promise<Member[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.members);
  const db = createPublicClient();
  if (!db) return membersFallback;
  const { data, error } = await db.from("members").select("*").order("position");
  if (error || !data.length) {
    if (error) warn("members", error);
    return membersFallback;
  }
  return data;
}

// ---------------------------------------------------------------------------
// Mur des invités (les plus récents d'abord)
// ---------------------------------------------------------------------------

export async function getGuests(): Promise<Guest[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.guests);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("guests")
    .select("*")
    .eq("published", true)
    .order("played_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) {
    warn("guests", error);
    return [];
  }
  return data;
}

// ---------------------------------------------------------------------------
// Morceaux (étape 4)
// ---------------------------------------------------------------------------

export type SongDetail = Song & { sections: SongSection[]; scores: Score[] };

/** Morceau du répertoire, avec le nombre de sections et les transpositions disponibles. */
export type SongCard = Song & { section_count: number; transpositions: string[] };

export async function getSongs(): Promise<SongCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.songs);
  const fallback = demoSongs.map(({ sections, scores, ...s }) => ({
    ...s,
    section_count: sections.length,
    transpositions: scores.map((sc) => sc.transposition),
  }));
  const db = createPublicClient();
  if (!db) return fallback;
  const { data, error } = await db
    .from("songs")
    .select("*, sections:song_sections(id), scores(transposition)")
    .eq("published", true)
    .order("title");
  if (error) {
    warn("songs", error);
    return fallback;
  }
  type Row = Song & { sections: { id: string }[]; scores: { transposition: string }[] };
  return (data as unknown as Row[]).map(({ sections, scores, ...s }) => ({
    ...s,
    section_count: sections.length,
    transpositions: scores.map((sc) => sc.transposition),
  }));
}

export async function getSong(slug: string): Promise<SongDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.songs, `song:${slug}`);
  const fallback = demoSongs.find((s) => s.slug === slug) ?? null;
  const db = createPublicClient();
  if (!db) return fallback;
  const { data, error } = await db
    .from("songs")
    .select("*, sections:song_sections(*), scores(*)")
    .eq("slug", slug)
    .eq("published", true)
    .order("position", { referencedTable: "song_sections" })
    .maybeSingle();
  if (error) {
    warn(`song ${slug}`, error);
    return fallback;
  }
  const song = data as SongDetail | null;
  if (song) song.sections.sort((a, b) => a.position - b.position);
  return song;
}

// ---------------------------------------------------------------------------
// Dates (étape 5)
// ---------------------------------------------------------------------------

export async function getGigs(): Promise<Gig[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gigs);
  const db = createPublicClient();
  if (!db) return demoGigs();
  const { data, error } = await db.from("gigs").select("*").eq("published", true).order("date");
  if (error) {
    warn("gigs", error);
    return demoGigs();
  }
  return data;
}

/** Dates publiées, séparées en « à venir » (croissant) et « passées » (décroissant). Recalculé toutes les heures. */
export async function getAgenda(): Promise<{ upcoming: Gig[]; past: Gig[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gigs);
  const gigs = await getGigs();
  // Une date reste « à venir » jusqu'au lendemain matin
  const cutoff = Date.now() - 12 * 3600 * 1000;
  return {
    upcoming: gigs.filter((g) => new Date(g.date).getTime() >= cutoff),
    past: gigs.filter((g) => new Date(g.date).getTime() < cutoff).reverse(),
  };
}

// ---------------------------------------------------------------------------
// Vidéos de concert : clé `videos` de site_content, une vidéo par ligne
// « lien ou identifiant YouTube | titre | lieu, date »
// ---------------------------------------------------------------------------

export type LiveVideo = { youtubeId: string; title: string; caption: string | null };

export function parseVideos(raw: string | undefined): LiveVideo[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((line) => line.split("|").map((p) => p.trim()))
    .map(([link, title, caption]) => {
      const id = link?.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? (/^[\w-]{11}$/.test(link ?? "") ? link : null);
      return id ? { youtubeId: id, title: title || "Live", caption: caption || null } : null;
    })
    .filter((v): v is LiveVideo => v !== null);
}

export async function getVideos(): Promise<LiveVideo[]> {
  const content = await getSiteContent();
  return parseVideos(content.videos);
}
