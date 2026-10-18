"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { saveSections } from "@/lib/admin/actions";
import { parseTimecode } from "@/lib/admin/utils";
import { timecode } from "@/lib/music";
import type { SongSection } from "@/lib/supabase/types";
import { loadYouTubeApi, type YTPlayer } from "@/lib/youtube";
import { ResultMessage, type ActionResult } from "./ui";

type Row = { key: string; label: string; start: string; bars: string };

const SUGGESTIONS = ["Intro", "Thème A", "Thème B", "Solos", "Pont", "Thème A", "Outro"];
const LABELS = ["Intro", "Thème", "Thème A", "Thème B", "Couplet", "Refrain", "Solos", "Échanges", "Pont", "Break", "Coda", "Outro"];

let uid = 0;
const newKey = () => `r${++uid}`;

/** Empreinte des lignes (sans les clés techniques) pour savoir s'il reste des changements à enregistrer. */
const snapshot = (rows: Row[]) => JSON.stringify(rows.map((r) => [r.label, r.start, r.bars]));

/** 70.4 → « 1:10.4 » (le dixième seulement s'il existe) */
function fmt(seconds: number) {
  const tenth = Math.round(seconds * 10) % 10;
  return timecode(seconds) + (tenth ? `.${tenth}` : "");
}

export function StructureEditor({ songId, youtubeId, sections }: { songId: string; youtubeId: string | null; sections: SongSection[] }) {
  const initial = useCallback(
    () => sections.map((s) => ({ key: newKey(), label: s.label, start: fmt(Number(s.start_seconds)), bars: s.bars ? String(s.bars) : "" })),
    [sections],
  );
  const [rows, setRows] = useState<Row[]>(initial);
  const [saved, setSaved] = useState(() => snapshot(initial()));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [saving, start] = useTransition();
  const [time, setTime] = useState(0);
  const [ready, setReady] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const focusKey = useRef<string | null>(null);

  const dirty = snapshot(rows) !== saved;

  // Lecteur YouTube
  useEffect(() => {
    if (!youtubeId) return;
    let cancelled = false;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !mountRef.current) return;
        const host = document.createElement("div");
        mountRef.current.replaceChildren(host);
        playerRef.current = new YT.Player(host, {
          videoId: youtubeId,
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: { onReady: () => setReady(true) },
        });
      })
      .catch(() => setReady(false));
    const id = window.setInterval(() => {
      const t = playerRef.current?.getCurrentTime?.();
      if (typeof t === "number") setTime(t);
    }, 150);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [youtubeId]);

  // Prévenir avant de quitter avec des changements non enregistrés
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Focus sur le libellé d'une section qu'on vient d'ajouter
  useEffect(() => {
    if (!focusKey.current) return;
    document.querySelector<HTMLInputElement>(`[data-row="${focusKey.current}"]`)?.select();
    focusKey.current = null;
  });

  function update(key: string, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function mark() {
    const t = Math.round(time * 10) / 10;
    const key = newKey();
    focusKey.current = key;
    setRows((rs) => {
      const label = SUGGESTIONS[rs.length] ?? `Section ${rs.length + 1}`;
      const next = [...rs, { key, label, start: fmt(t), bars: "" }];
      return next.sort((a, b) => (parseTimecode(a.start) ?? 0) - (parseTimecode(b.start) ?? 0));
    });
  }

  function move(i: number, d: -1 | 1) {
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  }

  function seek(start: string) {
    const s = parseTimecode(start);
    if (s === null || !playerRef.current) return;
    playerRef.current.seekTo(s, true);
    playerRef.current.playVideo();
  }

  const invalid = rows.filter((r) => parseTimecode(r.start) === null || !r.label.trim());
  const outOfOrder = rows.some((r, i) => i > 0 && (parseTimecode(r.start) ?? 0) < (parseTimecode(rows[i - 1].start) ?? 0));

  function save() {
    if (invalid.length) {
      setResult({ ok: false, message: "Chaque section a besoin d'un nom et d'un début valide (ex. 1:10)." });
      return;
    }
    start(async () => {
      const r = await saveSections(
        songId,
        rows.map((row) => ({ label: row.label, start_seconds: parseTimecode(row.start) ?? 0, bars: row.bars ? Number(row.bars) : null })),
      );
      setResult(r);
      if (r.ok) setSaved(snapshot(rows));
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {youtubeId ? (
        <div className="lg:sticky lg:top-16 lg:z-10 lg:bg-ink lg:pb-4">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink-2">
            <div ref={mountRef} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" />
            {!ready ? <p className="absolute inset-0 flex items-center justify-center text-cream-dim">Chargement de la vidéo…</p> : null}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Button size="lg" onClick={mark} disabled={!ready}>
              Marquer ici
            </Button>
            <p className="tech text-2xl text-mustard" aria-live="off">
              {fmt(Math.floor(time * 10) / 10)}
            </p>
            <p className="text-sm text-cream-dim">Lancez la vidéo et appuyez au début de chaque section.</p>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl bg-ink-2 p-4 text-cream-dim">
          Ajoutez un lien YouTube au morceau pour marquer les sections en regardant la vidéo. Vous pouvez aussi les saisir à la main.
        </p>
      )}

      {rows.length ? (
        <ol className="flex flex-col gap-2">
          {rows.map((r, i) => {
            const bad = parseTimecode(r.start) === null || !r.label.trim();
            return (
              <li key={r.key} className={cn("grid grid-cols-[1fr_auto] gap-2 rounded-2xl bg-ink-2 p-3 ring-1 sm:grid-cols-[2rem_1fr_6rem_5rem_auto] sm:items-center", bad ? "ring-orange" : "ring-ink-3")}>
                <span className="tech hidden text-cream-dim sm:block">{i + 1}</span>
                <label className="col-span-2 sm:col-span-1">
                  <span className="sr-only">Nom de la section {i + 1}</span>
                  <input
                    data-row={r.key}
                    list="noms-sections"
                    value={r.label}
                    onChange={(e) => update(r.key, { label: e.target.value })}
                    className="w-full rounded-xl border-2 border-ink-3 bg-ink px-3 py-2 font-semibold focus:border-mustard focus:outline-none"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-xs text-cream-dim sm:sr-only">Début</span>
                  <input
                    value={r.start}
                    inputMode="decimal"
                    onChange={(e) => update(r.key, { start: e.target.value })}
                    aria-label={`Début de ${r.label || "la section"}`}
                    className="tech w-full rounded-xl border-2 border-ink-3 bg-ink px-3 py-2 text-mustard focus:border-mustard focus:outline-none"
                  />
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-xs text-cream-dim sm:sr-only">Mesures</span>
                  <input
                    value={r.bars}
                    inputMode="numeric"
                    placeholder="mes."
                    onChange={(e) => update(r.key, { bars: e.target.value.replace(/\D/g, "") })}
                    aria-label={`Nombre de mesures de ${r.label || "la section"}`}
                    className="tech w-full rounded-xl border-2 border-ink-3 bg-ink px-3 py-2 focus:border-mustard focus:outline-none"
                  />
                </label>
                <div className="col-span-2 flex flex-wrap gap-1 sm:col-span-1">
                  {youtubeId ? (
                    <>
                      <IconButton label="Écouter depuis ce début" onClick={() => seek(r.start)}>▶</IconButton>
                      <IconButton label="Caler ce début sur la vidéo" onClick={() => update(r.key, { start: fmt(Math.round(time * 10) / 10) })}>
                        ⌖
                      </IconButton>
                    </>
                  ) : null}
                  <IconButton label="Monter" onClick={() => move(i, -1)} disabled={i === 0}>↑</IconButton>
                  <IconButton label="Descendre" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>↓</IconButton>
                  <IconButton label="Supprimer la section" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} danger>
                    ✕
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-cream-dim">Aucune section pour l&apos;instant.</p>
      )}
      <datalist id="noms-sections">
        {LABELS.map((l) => (
          <option key={l} value={l} />
        ))}
      </datalist>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            const key = newKey();
            focusKey.current = key;
            const last = rows.length ? (parseTimecode(rows[rows.length - 1].start) ?? 0) : -10;
            setRows((rs) => [...rs, { key, label: SUGGESTIONS[rs.length] ?? `Section ${rs.length + 1}`, start: fmt(Math.max(0, last + 10)), bars: "" }]);
          }}
        >
          Ajouter une section
        </Button>
        {outOfOrder ? (
          <button
            type="button"
            onClick={() => setRows((rs) => [...rs].sort((a, b) => (parseTimecode(a.start) ?? 0) - (parseTimecode(b.start) ?? 0)))}
            className="text-sm font-semibold text-mustard underline underline-offset-4"
          >
            Les débuts ne sont pas dans l&apos;ordre : trier par temps
          </button>
        ) : null}
      </div>

      <div
        className={cn(
          "flex flex-wrap items-center gap-4",
          dirty && "sticky bottom-0 z-10 -mx-[var(--gutter)] border-t border-ink-3 bg-ink/95 px-[var(--gutter)] py-4 backdrop-blur lg:mx-0 lg:rounded-2xl lg:border lg:px-5",
        )}
      >
        <Button size="lg" onClick={save} disabled={saving || !dirty}>
          {saving ? "Enregistrement…" : "Enregistrer la structure"}
        </Button>
        {dirty ? <span className="text-sm text-cream-dim">Modifications non enregistrées</span> : null}
        <ResultMessage result={result} />
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-10 items-center justify-center rounded-xl text-lg ring-1 ring-inset transition-colors disabled:opacity-30",
        danger ? "text-orange-hot ring-orange/40 hover:bg-orange hover:text-ink" : "ring-ink-3 hover:bg-cream hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
