import Image from "next/image";
import { cn } from "@/components/ui/cn";

const placeholderTones = [
  "from-orange to-mustard",
  "from-green to-ink",
  "from-mustard to-orange",
  "from-ink-3 to-orange",
] as const;

type Props = {
  src: string | null;
  alt: string;
  /** Classes du cadre : ratio, arrondi, etc. */
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Choisit la teinte du placeholder */
  tone?: number;
};

/**
 * Photo traitée chaud. Si le fichier n'existe pas encore dans public/media,
 * affiche un placeholder façon impression en trame (halftone).
 */
export function Photo({ src, alt, className, sizes = "100vw", priority, tone = 0 }: Props) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={`${alt} (photo à venir)`}
        className={cn(
          "relative overflow-hidden bg-gradient-to-br",
          placeholderTones[tone % placeholderTones.length],
          className,
        )}
      >
        <div className="halftone absolute inset-0" />
      </div>
    );
  }
  return (
    <div className={cn("warm-photo relative", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
