import type { ReactNode } from "react";
import { cn } from "./cn";

type Tone = "cream" | "mustard" | "orange" | "green";

const tones: Record<Tone, string> = {
  cream: "bg-cream text-ink",
  mustard: "bg-mustard text-ink",
  orange: "bg-orange text-ink",
  green: "bg-green text-cream",
};

/** Petite étiquette (style, statut, filtre). */
export function Tag({
  children,
  tone = "cream",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold leading-none",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Info technique en mono : tempo, tonalité, timecode. */
export function Tech({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("tech text-mustard", className)}>{children}</span>;
}

/**
 * Pastille « date solidaire », dessinée comme un macaron de vinyle :
 * vert bouteille, texte qui tourne en cercle.
 */
export function SolidarityBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-3 rounded-full bg-green py-1.5 pr-4 pl-1.5 text-cream", className)}
    >
      <svg viewBox="0 0 40 40" className="size-8 shrink-0" aria-hidden="true">
        <circle cx="20" cy="20" r="19" fill="var(--tgl-mustard)" />
        <circle cx="20" cy="20" r="13" fill="none" stroke="var(--tgl-ink)" strokeWidth="0.6" opacity="0.5" />
        <circle cx="20" cy="20" r="9" fill="none" stroke="var(--tgl-ink)" strokeWidth="0.6" opacity="0.5" />
        <circle cx="20" cy="20" r="2.2" fill="var(--tgl-ink)" />
      </svg>
      <span className="text-sm leading-tight">
        <strong className="font-semibold">Date solidaire</strong>
        <span className="block text-cream/80">cachet reversé aux invités</span>
      </span>
    </span>
  );
}
