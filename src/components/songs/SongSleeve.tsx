import Image from "next/image";
import { cn } from "@/components/ui/cn";

const SLEEVES = [
  { bg: "bg-orange", fg: "text-ink", sun: "bg-mustard" },
  { bg: "bg-green", fg: "text-cream", sun: "bg-orange" },
  { bg: "bg-mustard", fg: "text-ink", sun: "bg-cream" },
  { bg: "bg-cream", fg: "text-ink", sun: "bg-orange" },
] as const;

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Pochette de vinyle d'un morceau. Sans visuel, on la dessine :
 * couleur selon le style, soleil 70s, trame d'impression.
 * Au survol du lien parent (.group), le disque sort de la pochette.
 */
export function SongSleeve({
  title,
  style,
  cover,
  className,
}: {
  title: string;
  style: string | null;
  cover: string | null;
  className?: string;
}) {
  const h = hash(style ?? title);
  const look = SLEEVES[h % SLEEVES.length];
  const sunX = 30 + (hash(title) % 45);
  const sunY = 18 + (hash(title + "y") % 30);

  return (
    <div className={cn("relative pr-[14%]", className)}>
      {/* Le disque, derrière la pochette */}
      <div
        aria-hidden="true"
        className="absolute top-[3%] right-0 aspect-square w-[86%] rounded-full bg-[radial-gradient(circle,var(--tgl-orange)_0_17%,#0d0b0a_17.5%_19%,#1d1815_19.5%_100%)] shadow-[inset_0_0_0_1px_rgb(243_233_215/0.08)] transition-transform duration-500 ease-groove group-hover:translate-x-[10%] group-hover:rotate-45 group-focus-visible:translate-x-[10%]"
      >
        <span className="absolute inset-[22%] rounded-full border border-cream/5" />
        <span className="absolute inset-[34%] rounded-full border border-cream/5" />
      </div>

      <div className={cn("relative aspect-square overflow-hidden rounded-[6px] shadow-[0_18px_40px_-16px_rgb(0_0_0/0.75)]", look.bg, look.fg)}>
        {cover ? (
          <div className="warm-photo absolute inset-0">
            <Image src={cover} alt="" fill sizes="(min-width: 1024px) 22rem, 45vw" className="object-cover" />
          </div>
        ) : (
          <>
            <span
              aria-hidden="true"
              className={cn("absolute size-[46%] rounded-full", look.sun)}
              style={{ left: `${sunX}%`, top: `${sunY}%`, transform: "translate(-50%, -50%)" }}
            />
            <span aria-hidden="true" className="halftone absolute inset-0 opacity-40" />
            <span className="font-display-black absolute inset-x-[8%] bottom-[7%] text-[clamp(1.4rem,4.2vw,2.4rem)] leading-[0.9] [text-wrap:balance]">
              {title}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
