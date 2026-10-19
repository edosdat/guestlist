"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { setContentValue } from "@/lib/admin/actions";
import { heroFocus } from "@/lib/media-focus";
import { ResultMessage, type ActionResult } from "./ui";

/**
 * Cadrage de la vidéo d'accueil sur ordinateur : l'écran est plus large que la vidéo,
 * le haut et le bas sont rognés. Le curseur choisit la partie qui reste visible.
 */
export function HeroFraming({ video, poster, value }: { video: string; poster: string; value: string }) {
  const [focus, setFocus] = useState(() => heroFocus(value));
  const [saved, setSaved] = useState(() => heroFocus(value));
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  function save() {
    start(async () => {
      const r = await setContentValue("hero_video_focus", String(focus));
      setResult(r.ok ? { ok: true, message: "Cadrage enregistré." } : r);
      if (r.ok) setSaved(focus);
    });
  }

  const where = focus <= 15 ? "le haut" : focus >= 85 ? "le bas" : focus < 42 ? "plutôt le haut" : focus > 58 ? "plutôt le bas" : "le centre";

  return (
    <div className="rounded-3xl bg-ink-2 p-5 ring-1 ring-ink-3 lg:col-span-2">
      <p className="font-semibold">Cadrage de la vidéo sur ordinateur</p>
      <p className="mt-1 text-sm text-cream-dim">
        Sur un écran large, le haut et le bas de la vidéo sont coupés. Déplacez le curseur jusqu&apos;à ce que l&apos;essentiel soit dans le cadre.
      </p>

      {video ? (
        <div className="mt-4 grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_14rem]">
          {/* Aperçu au format d'un écran d'ordinateur */}
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-ink-3 ring-1 ring-ink-3">
            <video
              src={video}
              poster={poster || undefined}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
              style={{ objectPosition: `50% ${focus}%` }}
            />
            <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold">Aperçu ordinateur</span>
          </div>

          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">
                On garde <span className="text-mustard">{where}</span>
              </span>
              <div className="flex items-center gap-3 text-xs text-cream-dim">
                <span>Haut</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={focus}
                  onChange={(e) => setFocus(Number(e.target.value))}
                  className="w-full accent-[var(--tgl-mustard)]"
                  aria-label="Partie de la vidéo gardée à l'écran, de haut en bas"
                />
                <span>Bas</span>
              </div>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={save} disabled={pending || focus === saved}>
                {pending ? "Enregistrement…" : "Enregistrer le cadrage"}
              </Button>
              <ResultMessage result={result} />
            </div>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-cream-dim">Envoyez d&apos;abord une vidéo d&apos;accueil.</p>
      )}
    </div>
  );
}
