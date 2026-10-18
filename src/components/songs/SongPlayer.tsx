"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/components/ui/cn";
import { sectionSpans, timecode } from "@/lib/music";
import type { SongSection } from "@/lib/supabase/types";

// ---------------------------------------------------------------------------
// YouTube IFrame Player API (chargée au premier clic seulement)
// ---------------------------------------------------------------------------

type YTPlayer = {
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
};

type YTNamespace = {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      host?: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number }) => void;
        onError?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        if (window.YT) resolve(window.YT);
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        apiPromise = null;
        reject(new Error("YouTube injoignable"));
      };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

// ---------------------------------------------------------------------------

type Status = "idle" | "loading" | "ready" | "error";

type Props = {
  youtubeId: string | null;
  title: string;
  sections: SongSection[];
  tempo: number | null;
};

export function SongPlayer({ youtubeId, title, sections, tempo }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const pendingSeek = useRef<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState<number | undefined>();
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const spans = useMemo(() => sectionSpans(sections, tempo, duration), [sections, tempo, duration]);
  const total = spans.length ? spans[spans.length - 1].end : duration ?? 0;
  const started = status === "ready" && (playing || time > 0);

  // Section en cours : la dernière dont le début est passé
  let active = -1;
  if (started) {
    for (let i = 0; i < spans.length; i++) if (time + 0.25 >= spans[i].start) active = i;
  }

  // Lecture de la position pendant que la vidéo joue
  useEffect(() => {
    if (status !== "ready" || !playing) return;
    const id = window.setInterval(() => {
      const t = playerRef.current?.getCurrentTime();
      if (typeof t === "number") setTime(t);
    }, 200);
    return () => window.clearInterval(id);
  }, [status, playing]);

  useEffect(() => () => playerRef.current?.destroy(), []);

  const play = useCallback(
    async (at?: number) => {
      if (!youtubeId) return;
      const player = playerRef.current;
      if (player && status === "ready") {
        if (at !== undefined) {
          player.seekTo(at, true);
          setTime(at);
        }
        player.playVideo();
        return;
      }
      if (status === "loading") {
        pendingSeek.current = at ?? pendingSeek.current;
        return;
      }
      pendingSeek.current = at ?? null;
      setStatus("loading");
      try {
        const YT = await loadYouTubeApi();
        const host = document.createElement("div");
        mountRef.current?.replaceChildren(host);
        playerRef.current = new YT.Player(host, {
          videoId: youtubeId,
          host: "https://www.youtube-nocookie.com",
          width: "100%",
          height: "100%",
          playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
          events: {
            onReady: ({ target }) => {
              setStatus("ready");
              const d = target.getDuration();
              if (d > 0) setDuration(d);
              if (pendingSeek.current !== null) {
                target.seekTo(pendingSeek.current, true);
                setTime(pendingSeek.current);
              }
              target.playVideo();
            },
            onStateChange: ({ data }) => {
              setPlaying(data === 1);
              const t = playerRef.current?.getCurrentTime();
              if (typeof t === "number") setTime(t);
            },
            onError: () => setStatus("error"),
          },
        });
      } catch {
        setStatus("error");
      }
    },
    [youtubeId, status],
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Vidéo */}
      <div className="relative aspect-video overflow-hidden rounded-[1.25rem] bg-ink-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]">
        <div ref={mountRef} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" />
        {status !== "ready" ? (
          youtubeId ? (
            <button
              type="button"
              onClick={() => play()}
              disabled={status === "loading"}
              className="group absolute inset-0 flex items-center justify-center"
              aria-label={`Lire la vidéo de travail : ${title}`}
            >
              {thumbFailed ? null : (
                <Image
                  src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
                  alt=""
                  fill
                  unoptimized
                  onError={() => setThumbFailed(true)}
                  className="object-cover opacity-70 [filter:sepia(0.35)_saturate(1.2)] transition-opacity group-hover:opacity-90"
                  priority
                />
              )}
              <span className="relative flex size-20 items-center justify-center rounded-full bg-orange text-ink shadow-lg transition-transform duration-300 ease-groove group-hover:scale-110 md:size-24">
                {status === "loading" ? (
                  <span className="size-7 animate-spin rounded-full border-4 border-ink border-t-transparent" />
                ) : (
                  <svg viewBox="0 0 24 24" className="ml-1 size-9" aria-hidden="true">
                    <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
                  </svg>
                )}
              </span>
              {status === "error" ? (
                <span className="absolute inset-x-4 bottom-4 rounded-xl bg-ink/90 p-3 text-sm text-cream">
                  La vidéo ne se charge pas. Vérifiez votre connexion, ou ouvrez-la sur{" "}
                  <a className="underline" href={`https://www.youtube.com/watch?v=${youtubeId}`} target="_blank" rel="noopener noreferrer">
                    YouTube
                  </a>
                  .
                </span>
              ) : null}
            </button>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-cream-dim">
              La vidéo de travail de ce morceau arrive bientôt.
            </div>
          )
        ) : null}
      </div>

      {/* Structure */}
      {sections.length ? (
        <section aria-labelledby="structure-titre">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="structure-titre" className="font-display-black text-3xl md:text-4xl">
              Structure
            </h2>
            <p className="tech text-cream-dim" aria-live="off">
              {timecode(time)}
              {total ? <span className="text-cream-dim"> / {timecode(total)}</span> : null}
            </p>
          </div>

          {/* Bande proportionnelle (souris) : la liste en dessous est la commande accessible */}
          <div className="relative mb-6 hidden h-14 gap-0.5 sm:flex" aria-hidden="true">
            {sections.map((s, i) => (
              <button
                key={s.id}
                type="button"
                tabIndex={-1}
                onClick={() => play(spans[i].start)}
                style={{ flexGrow: spans[i].duration, flexBasis: 0 }}
                className={cn(
                  "min-w-0 overflow-hidden rounded-md px-2 text-left text-xs font-semibold whitespace-nowrap transition-colors duration-200 first:rounded-l-xl last:rounded-r-xl",
                  i === active ? "bg-mustard text-ink" : "bg-ink-3 text-cream-dim hover:bg-cream/20 hover:text-cream",
                )}
              >
                <span className="block truncate">{s.label}</span>
              </button>
            ))}
            {started && total ? (
              <span
                className="pointer-events-none absolute -top-1.5 -bottom-1.5 w-0.5 rounded-full bg-cream shadow-[0_0_0_2px_var(--tgl-ink)]"
                style={{ left: `${Math.min(100, (time / total) * 100)}%` }}
              />
            ) : null}
          </div>

          <ol className="flex flex-col gap-1">
            {sections.map((s, i) => {
              const isActive = i === active;
              const progress = isActive ? Math.min(1, Math.max(0, (time - spans[i].start) / spans[i].duration)) : 0;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => play(spans[i].start)}
                    disabled={!youtubeId}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "relative grid w-full grid-cols-[2rem_1fr_auto] items-center gap-x-3 overflow-hidden rounded-2xl px-4 py-3 text-left transition-colors duration-200 sm:grid-cols-[2.5rem_1fr_auto_4.5rem]",
                      isActive ? "bg-mustard text-ink" : "hover:bg-ink-2 disabled:hover:bg-transparent",
                    )}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 bg-orange/35 transition-[width] duration-200 ease-linear"
                        style={{ width: `${progress * 100}%` }}
                      />
                    ) : null}
                    <span className={cn("tech relative", isActive ? "text-ink" : "text-cream-dim")}>{i + 1}</span>
                    <span className="relative text-lg font-semibold">{s.label}</span>
                    <span className={cn("tech relative hidden sm:block", isActive ? "text-ink" : "text-cream-dim")}>
                      {s.bars ? `${s.bars} mes.` : ""}
                    </span>
                    <span className={cn("tech relative text-right", isActive ? "text-ink" : "text-mustard")}>
                      <span className="sr-only">à </span>
                      {timecode(Number(s.start_seconds))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {youtubeId ? (
            <p className="mt-4 text-sm text-cream-dim">Touchez une section pour y aller directement.</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
