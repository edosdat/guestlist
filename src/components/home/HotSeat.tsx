import Image from "next/image";
import { cn } from "@/components/ui/cn";
import hotSeat from "../../../public/media/hot-seat.png";

/**
 * La chaise de l'invité sous le spot, avec le cercle pointillé posé sur l'assise.
 * Le cadre garde le ratio exact de la photo (pas de recadrage) : le cercle, placé en %
 * du cadre, reste donc sur l'assise à toutes les largeurs.
 */
export function HotSeat({ className, sizes = "(min-width: 768px) 50vw, 100vw" }: { className?: string; sizes?: string }) {
  return (
    <figure className={cn("relative aspect-[1672/940] overflow-hidden rounded-[1.5rem]", className)}>
      <Image
        src={hotSeat}
        alt="Une chaise vide sous un spot, sur scène : la place de l'invité"
        fill
        sizes={sizes}
        placeholder="blur"
        className="object-cover"
      />
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="pointer-events-none absolute top-[61%] left-[76%] w-[17%] -translate-x-1/2 -translate-y-1/2 overflow-visible"
      >
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="var(--tgl-cream)"
          strokeWidth="2.5"
          strokeDasharray="7 7"
          vectorEffect="non-scaling-stroke"
          className="seat-spin"
        />
      </svg>
    </figure>
  );
}
