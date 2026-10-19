"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";

/** focus : cadrage vertical sur ordinateur, en % (0 = haut, 100 = bas) */
type Props = { src: string | null; poster: string | null; focus?: number };

/**
 * Vidéo de fond du hero : en boucle, muette, lancée seulement si l'utilisateur
 * n'a pas demandé moins de mouvement. Le macaron permet de mettre le son.
 */
export function HeroVideo({ src, poster, focus = 50 }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) video.play().catch(() => {});
  }, []);

  function toggleSound() {
    const video = ref.current;
    if (!video) return;
    if (muted) {
      video.muted = false;
      video.currentTime = playing ? video.currentTime : 0;
      video.play().catch(() => {});
      setMuted(false);
    } else {
      video.muted = true;
      setMuted(true);
    }
  }

  return (
    <>
      <div className="absolute inset-0">
        {src ? (
          <div className="warm-photo absolute inset-0">
            <video
              ref={ref}
              className="h-full w-full object-cover md:object-[50%_var(--hero-focus)]"
              style={{ "--hero-focus": `${focus}%` } as React.CSSProperties}
              src={src}
              poster={poster ?? undefined}
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
          </div>
        ) : (
          <HeroPlaceholder />
        )}
        {/* Assombrit le bas pour lire le titre */}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--tgl-ink)_4%,rgb(20_17_16/0.55)_40%,rgb(20_17_16/0.15)_75%,rgb(20_17_16/0.5))]" />
      </div>

      {src ? (
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={!muted}
          className="group/sound absolute top-24 right-[var(--gutter)] z-10 size-28 rounded-full md:top-auto md:right-[var(--gutter)] md:bottom-16 md:size-36"
        >
          <span className="sr-only">{muted ? "Mettre le son" : "Couper le son"}</span>
          <SoundSticker muted={muted} />
        </button>
      ) : null}
    </>
  );
}

function SoundSticker({ muted }: { muted: boolean }) {
  const label = muted ? "mettre le son ● mettre le son ● " : "couper le son ● couper le son ● ";
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full drop-shadow-[0_6px_20px_rgb(0_0_0/0.45)]">
      <defs>
        <path id="sound-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle
        cx="60"
        cy="60"
        r="58"
        className={cn("transition-colors duration-300", muted ? "fill-mustard" : "fill-orange")}
      />
      <g className="sound-ring origin-center">
        <text fontFamily="var(--font-dm-sans)" fontWeight="700" fontSize="11.5" letterSpacing="1.2" fill="var(--tgl-ink)">
          <textPath href="#sound-ring">{label}</textPath>
        </text>
      </g>
      <circle cx="60" cy="60" r="27" fill="var(--tgl-ink)" />
      {muted ? (
        // Haut-parleur barré
        <g fill="none" stroke="var(--tgl-cream)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M50 54h5l7-6v24l-7-6h-5z" fill="var(--tgl-cream)" />
          <path d="M67 54l8 12M75 54l-8 12" />
        </g>
      ) : (
        // Ondes
        <g fill="none" stroke="var(--tgl-cream)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M48 54h5l7-6v24l-7-6h-5z" fill="var(--tgl-cream)" />
          <path d="M65 54a8 8 0 0 1 0 12M69 50a14 14 0 0 1 0 20" />
        </g>
      )}
    </svg>
  );
}

/** En attendant hero.mp4 : lumière de scène chaude qui respire. */
function HeroPlaceholder() {
  return (
    <div className="hero-placeholder absolute inset-0 overflow-hidden bg-ink" aria-hidden="true">
      <div className="hero-light absolute -top-1/4 left-1/2 h-[120%] w-[140%]" />
      <div className="halftone absolute inset-0 opacity-40" />
    </div>
  );
}
