import type { SongSection, Transposition } from "@/lib/supabase/types";

const NOTE_FR: Record<string, string> = {
  C: "Do", "C#": "Do♯", Db: "Ré♭", D: "Ré", "D#": "Ré♯", Eb: "Mi♭", E: "Mi", F: "Fa", "F#": "Fa♯",
  Gb: "Sol♭", G: "Sol", "G#": "Sol♯", Ab: "La♭", A: "La", "A#": "La♯", Bb: "Si♭", B: "Si",
};

/** « Dm » → « Ré mineur », « Bb » → « Si♭ majeur ». Renvoie la valeur brute si inconnue. */
export function keyName(key: string | null): string | null {
  if (!key) return null;
  const m = key.trim().match(/^([A-G](?:#|b)?)(m|min|-)?$/);
  if (!m) return key;
  const note = NOTE_FR[m[1]];
  return note ? `${note} ${m[2] ? "mineur" : "majeur"}` : key;
}

/** 75 → « 1:15 » */
export function timecode(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

export const TEMPO_BANDS = [
  { id: "lent", label: "Lent", hint: "moins de 90", test: (t: number) => t < 90 },
  { id: "medium", label: "Médium", hint: "90 à 110", test: (t: number) => t >= 90 && t <= 110 },
  { id: "rapide", label: "Rapide", hint: "plus de 110", test: (t: number) => t > 110 },
] as const;

export const TRANSPOSITIONS: Record<Transposition, { short: string; long: string; order: number; file: string }> = {
  C: { short: "Ut", long: "Instruments en ut", order: 1, file: "ut" },
  Bb: { short: "Si♭", long: "Instruments en si bémol", order: 2, file: "sib" },
  Eb: { short: "Mi♭", long: "Instruments en mi bémol", order: 3, file: "mib" },
  F_clef: { short: "Clé de fa", long: "Basse, trombone, tuba", order: 4, file: "cle-de-fa" },
};

/**
 * Durée estimée d'une section : jusqu'au début de la suivante, sinon d'après
 * le nombre de mesures (4 temps) et le tempo, sinon 20 s.
 */
export function sectionSpans(sections: SongSection[], tempo: number | null, total?: number) {
  return sections.map((s, i) => {
    const next = sections[i + 1];
    let end: number;
    if (next) end = Number(next.start_seconds);
    else if (total && total > Number(s.start_seconds)) end = total;
    else if (s.bars && tempo) end = Number(s.start_seconds) + (s.bars * 4 * 60) / tempo;
    else end = Number(s.start_seconds) + 20;
    return { start: Number(s.start_seconds), end, duration: Math.max(1, end - Number(s.start_seconds)) };
  });
}
