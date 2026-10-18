// Copie locale des données de démo (identique à supabase/seed.sql).
// Sert de repli quand Supabase est injoignable (build hors ligne, panne).
import type { Gig, Score, Song, SongSection, Transposition } from "@/lib/supabase/types";

type DemoSong = Omit<Song, "id" | "created_at" | "cover_url" | "published"> & {
  sections: Array<[label: string, start: number, bars: number]>;
};

const songs: DemoSong[] = [
  {
    slug: "demo-afro-groove", title: "Afro Groove (démo)", artist_original: "Composition", style: "Afro-funk",
    key: "Dm", tempo: 104, feel: "Straight 16ths", youtube_id: "dQw4w9WgXcQ",
    notes: "Thème à l'unisson basse et sax. Sur le thème B, la batterie passe sur les toms. Solos ouverts sur Dm7 : on relance le thème au signe du sax.",
    sections: [["Intro", 0, 8], ["Thème A", 14, 16], ["Thème B", 42, 16], ["Solos", 70, 32], ["Pont", 140, 8], ["Thème A", 155, 16], ["Outro", 190, 8]],
  },
  {
    slug: "demo-soul-jazz", title: "Soul Jazz (démo)", artist_original: "Composition", style: "Soul jazz",
    key: "F", tempo: 92, feel: "Swing léger", youtube_id: "dQw4w9WgXcQ",
    notes: "On reste piano sur le thème. Grille de solo : deux tours chacun, puis échanges de quatre mesures avec la batterie.",
    sections: [["Intro", 0, 4], ["Thème", 6, 32], ["Solos", 50, 64], ["Échanges", 130, 32], ["Thème", 165, 32], ["Coda", 205, 4]],
  },
  {
    slug: "demo-c-est-la-vie", title: "C'est la vie (démo)", artist_original: "Composition", style: "Funk absurde",
    key: "G", tempo: 110, feel: "Funk", youtube_id: "dQw4w9WgXcQ",
    notes: "Le pont est parlé : un texte absurde, dit très sérieusement par l'invité du soir. Ne pas sourire, c'est tout l'enjeu.",
    sections: [["Intro", 0, 8], ["Couplet", 15, 16], ["Refrain", 45, 8], ["Couplet", 62, 16], ["Refrain", 92, 8], ["Pont parlé", 110, 16], ["Refrain", 145, 8], ["Outro", 165, 8]],
  },
];

const scoreCodes: Array<[Transposition, string, string]> = [
  ["C", "Instruments en ut", "c"],
  ["Bb", "Instruments en si bémol", "bb"],
  ["Eb", "Instruments en mi bémol", "eb"],
  ["F_clef", "Clé de fa", "f"],
];

export const demoSongs: Array<Song & { sections: SongSection[]; scores: Score[] }> = songs.map(({ sections, ...s }) => {
  const id = `demo-${s.slug}`;
  return {
    ...s,
    id,
    cover_url: null,
    published: true,
    created_at: "2026-10-18T00:00:00Z",
    sections: sections.map(([label, start, bars], i) => ({
      id: `${id}-s${i + 1}`, song_id: id, label, start_seconds: start, bars, position: i + 1,
    })),
    scores: scoreCodes.map(([transposition, instrument_label, code]) => ({
      id: `${id}-${code}`, song_id: id, instrument_label, transposition, file_path: `/demo/partitions/${s.slug}-${code}.pdf`,
    })),
  };
});

/** Dates de démo, relatives au jour du build. */
export function demoGigs(): Gig[] {
  const day = 24 * 3600 * 1000;
  const base = new Date("2026-10-18T19:00:00Z").getTime();
  return [
    { id: "demo-g1", date: new Date(base - 30 * day).toISOString(), venue: "Club démo", city: "Toulouse", description: "Date passée.", is_solidarity: false, seeking_guests: false, published: true },
    { id: "demo-g2", date: new Date(base + 20 * day).toISOString(), venue: "Bar démo", city: "Toulouse", description: "Date de démonstration : on cherche un percussionniste.", is_solidarity: false, seeking_guests: true, published: true },
    { id: "demo-g3", date: new Date(base + 45 * day).toISOString(), venue: "Salle démo", city: "Toulouse", description: "Date solidaire : le cachet est reversé aux invités.", is_solidarity: true, seeking_guests: true, published: true },
  ];
}
