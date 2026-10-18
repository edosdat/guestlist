import { cacheLife, cacheTag } from "next/cache";
import { band, home } from "@/content/site";
import { createPublicClient } from "@/lib/supabase/public";
import type { Gig, Member, Score, Song, SongSection } from "@/lib/supabase/types";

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
// Morceaux (étape 4)
// ---------------------------------------------------------------------------

export type SongDetail = Song & { sections: SongSection[]; scores: Score[] };

export async function getSongs(): Promise<Song[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.songs);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("songs").select("*").eq("published", true).order("title");
  if (error) {
    warn("songs", error);
    return [];
  }
  return data;
}

export async function getSong(slug: string): Promise<SongDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.songs, `song:${slug}`);
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("songs")
    .select("*, sections:song_sections(*), scores(*)")
    .eq("slug", slug)
    .eq("published", true)
    .order("position", { referencedTable: "song_sections" })
    .maybeSingle();
  if (error) {
    warn(`song ${slug}`, error);
    return null;
  }
  return data as SongDetail | null;
}

// ---------------------------------------------------------------------------
// Dates (étape 5)
// ---------------------------------------------------------------------------

export async function getGigs(): Promise<Gig[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gigs);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db.from("gigs").select("*").eq("published", true).order("date");
  if (error) {
    warn("gigs", error);
    return [];
  }
  return data;
}
