"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "./cn";

/**
 * Disque vinyle qui tourne avec le scroll (et s'arrête quand on s'arrête).
 * Décoratif : masqué aux lecteurs d'écran.
 */
export function Vinyl({ className, label = "TGL" }: { className?: string; label?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const raw = useTransform(scrollY, (y) => y * 0.35);
  const rotate = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.6 });

  const grooves = Array.from({ length: 14 }, (_, i) => 47 - i * 1.6);

  return (
    <motion.svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn("block", className)}
      style={reduce ? undefined : { rotate }}
    >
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
      <text x="50" y="60" textAnchor="middle" fontFamily="var(--font-jetbrains)" fontSize="2.6" fill="var(--tgl-ink)">
        face A, 33 tours
      </text>
      <circle cx="50" cy="50" r="1.6" fill="var(--tgl-ink)" />
    </motion.svg>
  );
}
