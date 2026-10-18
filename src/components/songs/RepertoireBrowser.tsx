"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/components/ui/cn";
import { keyName, TEMPO_BANDS, TRANSPOSITIONS } from "@/lib/music";
import type { Transposition } from "@/lib/supabase/types";
import { SongSleeve } from "./SongSleeve";

export type RepertoireSong = {
  slug: string;
  title: string;
  style: string | null;
  key: string | null;
  tempo: number | null;
  feel: string | null;
  cover_url: string | null;
  transpositions: string[];
};

type TempoId = (typeof TEMPO_BANDS)[number]["id"];

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-full px-4 text-[0.9375rem] font-medium ring-1 ring-inset transition-colors duration-200",
        pressed ? "bg-cream text-ink ring-cream" : "text-cream ring-ink-3 hover:ring-cream-dim",
      )}
    >
      {children}
    </button>
  );
}

export function RepertoireBrowser({ songs }: { songs: RepertoireSong[] }) {
  const [style, setStyle] = useState<string | null>(null);
  const [key, setKey] = useState<string>("");
  const [tempo, setTempo] = useState<TempoId | null>(null);

  const styles = useMemo(() => [...new Set(songs.map((s) => s.style).filter(Boolean))].sort() as string[], [songs]);
  const keys = useMemo(() => [...new Set(songs.map((s) => s.key).filter(Boolean))].sort() as string[], [songs]);
  // On ne propose que les tempos représentés dans le répertoire
  const bands = useMemo(() => TEMPO_BANDS.filter((b) => songs.some((s) => s.tempo && b.test(s.tempo))), [songs]);

  const visible = songs.filter((s) => {
    if (style && s.style !== style) return false;
    if (key && s.key !== key) return false;
    if (tempo) {
      const band = TEMPO_BANDS.find((b) => b.id === tempo)!;
      if (!s.tempo || !band.test(s.tempo)) return false;
    }
    return true;
  });
  const filtered = Boolean(style || key || tempo);

  function reset() {
    setStyle(null);
    setKey("");
    setTempo(null);
  }

  return (
    <div>
      <div className="flex flex-col gap-5 border-y border-ink-3 py-6 lg:flex-row lg:items-start lg:gap-10">
        {styles.length > 1 ? (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold text-cream-dim">Style</legend>
            <div className="flex flex-wrap gap-2">
              {styles.map((s) => (
                <Chip key={s} pressed={style === s} onClick={() => setStyle(style === s ? null : s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </fieldset>
        ) : null}

        {bands.length > 1 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold text-cream-dim">Tempo</legend>
          <div className="flex flex-wrap gap-2">
            {bands.map((b) => (
              <Chip key={b.id} pressed={tempo === b.id} onClick={() => setTempo(tempo === b.id ? null : b.id)}>
                {b.label} <span className="tech ml-1 opacity-70">{b.hint}</span>
              </Chip>
            ))}
          </div>
        </fieldset>
        ) : null}

        {keys.length > 1 ? (
          <div className="flex flex-col gap-2">
            <label htmlFor="filtre-tonalite" className="mb-2 text-sm font-semibold text-cream-dim">
              Tonalité
            </label>
            <select
              id="filtre-tonalite"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="min-h-10 rounded-full border-2 border-ink-3 bg-ink-2 px-4 pr-10 text-cream focus:border-mustard focus:outline-none"
            >
              <option value="">Toutes</option>
              {keys.map((k) => (
                <option key={k} value={k}>
                  {keyName(k)} ({k})
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex min-h-10 items-center justify-between gap-4">
        <p role="status" className="text-cream-dim">
          {visible.length} morceau{visible.length > 1 ? "x" : ""}
          {filtered ? " correspondant" + (visible.length > 1 ? "s" : "") : ""}
        </p>
        {filtered ? (
          <button type="button" onClick={reset} className="font-semibold underline decoration-mustard decoration-2 underline-offset-4">
            Retirer les filtres
          </button>
        ) : null}
      </div>

      {visible.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((s) => (
            <li key={s.slug}>
              <Link href={`/musiciens/repertoire/${s.slug}`} className="group block rounded-lg focus-visible:outline-offset-8">
                <SongSleeve title={s.title} style={s.style} cover={s.cover_url} />
                <h2 className="font-display-black mt-4 text-xl leading-tight md:text-2xl">{s.title}</h2>
                <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-cream-dim">
                  {s.style ? <span>{s.style}</span> : null}
                  {s.key ? <span className="tech text-mustard">{s.key}</span> : null}
                  {s.tempo ? <span className="tech text-mustard">{s.tempo} bpm</span> : null}
                </p>
                {s.transpositions.length ? (
                  <p className="sr-only">
                    Partitions :{" "}
                    {s.transpositions.map((t) => TRANSPOSITIONS[t as Transposition]?.short ?? t).join(", ")}
                  </p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-3xl bg-ink-2 p-8 text-center">
          <p className="text-lg">Aucun morceau ne correspond à ces filtres. On a pourtant regardé derrière l&apos;ampli.</p>
          <button type="button" onClick={reset} className="mt-4 font-semibold underline decoration-mustard decoration-2 underline-offset-4">
            Retirer les filtres
          </button>
        </div>
      )}
    </div>
  );
}
