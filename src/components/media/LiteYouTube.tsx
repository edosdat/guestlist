"use client";

import Image from "next/image";
import { useState } from "react";

/** Vidéo YouTube légère : la miniature d'abord, le lecteur seulement au clic. */
export function LiteYouTube({ id, title, priority }: { id: string; title: string; priority?: boolean }) {
  const [active, setActive] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-[1.25rem] bg-ink-2">
      {active ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setActive(true)} className="group absolute inset-0 flex items-center justify-center" aria-label={`Lire : ${title}`}>
          {thumbFailed ? null : (
            <Image
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              fill
              unoptimized
              priority={priority}
              onError={() => setThumbFailed(true)}
              className="object-cover opacity-75 [filter:sepia(0.35)_saturate(1.2)] transition-opacity group-hover:opacity-95"
            />
          )}
          <span className="relative flex size-16 items-center justify-center rounded-full bg-orange text-ink transition-transform duration-300 ease-groove group-hover:scale-110 md:size-20">
            <svg viewBox="0 0 24 24" className="ml-1 size-8" aria-hidden="true">
              <path d="M7 4.5v15l13-7.5z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
