"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { createZip } from "@/lib/zip";
import { PdfPreview } from "./PdfPreview";

export type ScoreFile = {
  id: string;
  short: string; // « Si♭ »
  long: string; // « Instruments en si bémol »
  url: string; // aperçu
  downloadUrl: string;
  fileName: string; // « afro-groove-sib.pdf »
};

type ZipState = { kind: "idle" } | { kind: "working"; done: number } | { kind: "error"; message: string };

export function Scores({ scores, archiveName }: { scores: ScoreFile[]; archiveName: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [zip, setZip] = useState<ZipState>({ kind: "idle" });
  const current = scores.find((s) => s.id === preview);
  const previewRef = useRef<HTMLDivElement>(null);

  // À l'ouverture, on amène l'aperçu sous les yeux (sur mobile il est sous la liste)
  useEffect(() => {
    if (!preview) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    previewRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [preview]);

  async function downloadAll() {
    setZip({ kind: "working", done: 0 });
    try {
      const files: Array<{ name: string; data: Uint8Array }> = [];
      for (const s of scores) {
        const res = await fetch(s.url);
        if (!res.ok) throw new Error(s.short);
        files.push({ name: s.fileName, data: new Uint8Array(await res.arrayBuffer()) });
        setZip({ kind: "working", done: files.length });
      }
      const href = URL.createObjectURL(createZip(files));
      const a = document.createElement("a");
      a.href = href;
      a.download = archiveName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      setZip({ kind: "idle" });
    } catch (e) {
      const which = e instanceof Error ? e.message : "";
      setZip({
        kind: "error",
        message: `La partition ${which} n'a pas pu être récupérée. Réessayez, ou téléchargez les partitions une par une.`,
      });
    }
  }

  if (!scores.length) {
    return <p className="text-cream-dim">Les partitions de ce morceau ne sont pas encore en ligne. Le copiste y travaille, à la plume.</p>;
  }

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {scores.map((s) => {
          const open = s.id === preview;
          return (
            <li
              key={s.id}
              className={cn(
                "flex flex-col justify-between gap-6 rounded-3xl p-5 transition-colors duration-200",
                open ? "bg-cream text-ink" : "bg-ink-2 ring-1 ring-ink-3",
              )}
            >
              <div>
                <p className="font-display-black text-4xl leading-none md:text-5xl">{s.short}</p>
                <p className={cn("mt-2 text-sm", open ? "text-ink/75" : "text-cream-dim")}>{s.long}</p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls="apercu-partition"
                  onClick={() => setPreview(open ? null : s.id)}
                  className="underline decoration-2 underline-offset-4 hover:decoration-orange"
                >
                  {open ? "Fermer" : "Voir la partition"}
                </button>
                <a
                  href={s.downloadUrl}
                  download={s.fileName}
                  className={cn("underline decoration-2 underline-offset-4", open ? "decoration-orange" : "decoration-mustard hover:decoration-orange")}
                >
                  Télécharger<span className="sr-only"> la partition {s.short}</span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button variant="secondary" onClick={downloadAll} disabled={zip.kind === "working"}>
          {zip.kind === "working" ? `On range les pupitres… ${zip.done}/${scores.length}` : "Tout télécharger (.zip)"}
        </Button>
        <p role="status" className="text-sm text-orange-hot">
          {zip.kind === "error" ? zip.message : null}
        </p>
      </div>

      {current ? (
        <div id="apercu-partition" ref={previewRef} className="mt-8 scroll-mt-20 overflow-hidden rounded-3xl bg-cream">
          <div className="flex items-center justify-between gap-4 px-5 py-3 text-ink">
            <p className="font-semibold">{current.long}</p>
            <a href={current.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline underline-offset-4">
              Plein écran
            </a>
          </div>
          <PdfPreview key={current.id} url={current.url} title={`Partition ${current.long}`} />
        </div>
      ) : null}
    </div>
  );
}
