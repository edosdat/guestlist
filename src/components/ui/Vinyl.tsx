"use client";

import { useEffect, useRef } from "react";
import { cn } from "./cn";

/**
 * Disque vinyle qui tourne avec le scroll (et ralentit en douceur quand on s'arrête).
 * Sans bibliothèque : une boucle légère, active seulement quand le disque est visible.
 * Décoratif : masqué aux lecteurs d'écran.
 */
export function Vinyl({ className, label = "TGL" }: { className?: string; label?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let current = window.scrollY * 0.35;
    let frame = 0;
    let visible = false;
    const tick = () => {
      const target = window.scrollY * 0.35;
      current += (target - current) * 0.12;
      el.style.transform = `rotate(${current.toFixed(2)}deg)`;
      frame = Math.abs(target - current) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) onScroll();
    });
    io.observe(el);
    el.style.transform = `rotate(${current.toFixed(2)}deg)`;
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const grooves = Array.from({ length: 14 }, (_, i) => 47 - i * 1.6);

  return (
    <svg ref={ref} viewBox="0 0 100 100" aria-hidden="true" className={cn("block will-change-transform", className)}>
      <defs>
        <radialGradient id="vinyl-sheen" cx="30%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#3a302a" />
          <stop offset="45%" stopColor="#0d0b0a" />
          <stop offset="100%" stopColor="#1a1512" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="49" fill="url(#vinyl-sheen)" />
      {grooves.map((r) => (
        <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#f3e9d7" strokeOpacity="0.06" strokeWidth="0.35" />
      ))}
      {/* reflet qui révèle la rotation */}
      <path d="M50 3 A47 47 0 0 1 88 24 L50 50 Z" fill="#f3e9d7" opacity="0.05" />
      <circle cx="50" cy="50" r="17" fill="var(--tgl-orange)" />
      <circle cx="50" cy="50" r="12.5" fill="none" stroke="var(--tgl-ink)" strokeOpacity="0.35" strokeWidth="0.4" />
      <text
        x="50"
        y="45"
        textAnchor="middle"
        fontFamily="var(--font-fraunces)"
        fontWeight="900"
        fontSize="7"
        fill="var(--tgl-ink)"
      >
        {label}
      </text>
      <text x="50" y="60" textAnchor="middle" fontFamily="var(--font-dm-sans)" fontSize="2.6" fill="var(--tgl-ink)">
        face A, 33 tours
      </text>
      <circle cx="50" cy="50" r="1.6" fill="var(--tgl-ink)" />
    </svg>
  );
}
