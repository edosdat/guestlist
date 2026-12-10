import Image from "next/image";
import Link from "next/link";
import { cn } from "@/components/ui/cn";
import { monthYear } from "@/lib/dates";
import type { Guest } from "@/lib/supabase/types";

// Inclinaisons fixes (pas d'aléatoire : même rendu serveur et navigateur)
const TILTS = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "rotate-2", "-rotate-[1.5deg]", "rotate-1"];
const TAPES = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3"];
// Fond des invités sans photo, en alternance
const FILLS = ["bg-green", "bg-orange", "bg-ink-3"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** Un invité, façon tirage instantané scotché au mur. */
export function Polaroid({ guest, index, compact = false }: { guest: Guest; index: number; compact?: boolean }) {
  const when = [guest.venue, guest.played_on ? monthYear(guest.played_on) : null].filter(Boolean).join(", ");
  return (
    <figure
      className={cn(
        "relative rounded-[3px] bg-cream text-ink shadow-[0_18px_30px_-14px_rgb(0_0_0/0.7)]",
        compact ? "p-2 pb-3" : "p-2.5 pb-4 sm:p-3 sm:pb-5",
        TILTS[index % TILTS.length],
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute -top-3 left-1/2 h-6 w-[42%] -translate-x-1/2 bg-mustard/80 mix-blend-multiply", TAPES[index % TAPES.length])}
      />
      <div className="warm-photo relative aspect-square bg-ink">
        {guest.photo_url ? (
          <Image src={guest.photo_url} alt={`${guest.name}, invité des Sidemen`} fill sizes={compact ? "(min-width: 768px) 14rem, 45vw" : "(min-width: 1024px) 18rem, (min-width: 640px) 30vw, 45vw"} className="object-cover" />
        ) : (
          <div role="img" aria-label={`${guest.name} (photo à venir)`} className={cn("absolute inset-0 flex items-center justify-center", FILLS[index % FILLS.length])}>
            <div className="halftone absolute inset-0 opacity-60" />
            <span aria-hidden="true" className="font-display-black relative text-5xl text-cream sm:text-6xl">
              {initials(guest.name)}
            </span>
          </div>
        )}
      </div>
      <figcaption className={cn("px-1", compact ? "mt-2" : "mt-3")}>
        <span className={cn("font-display-black block leading-[0.95]", compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl")}>
          {guest.link ? (
            <Link href={guest.link} target="_blank" rel="noopener noreferrer" className="underline decoration-orange decoration-2 underline-offset-4 hover:decoration-ink">
              {guest.name}
            </Link>
          ) : (
            guest.name
          )}
        </span>
        <span className="mt-1 block text-sm font-semibold text-orange">{guest.instrument}</span>
        {when && !compact ? <span className="mt-0.5 block text-sm text-ink/70">{when}</span> : null}
        {guest.note && !compact ? <span className="font-display-soft mt-3 block text-[0.95rem] leading-snug text-ink/85">« {guest.note} »</span> : null}
      </figcaption>
    </figure>
  );
}

/** Le cadre vide : la place du prochain invité. */
export function EmptyFrame({
  index,
  href = "/musiciens",
  title = "Votre photo ici ?",
  text = "Venez jouer une date avec nous.",
}: {
  index: number;
  href?: string;
  title?: string;
  text?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full min-h-56 flex-col items-center justify-center gap-2 rounded-[3px] border-2 border-dashed border-cream/40 p-5 text-center transition-colors hover:border-mustard",
        TILTS[index % TILTS.length],
      )}
    >
      <span className="font-display-black text-2xl leading-none text-cream group-hover:text-mustard">{title}</span>
      <span className="text-sm text-cream-dim">{text}</span>
    </Link>
  );
}
