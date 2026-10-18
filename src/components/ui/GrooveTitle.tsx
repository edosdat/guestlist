import { Fragment, type CSSProperties, type ElementType } from "react";
import { cn } from "./cn";

type Props = {
  children: string;
  as?: ElementType;
  className?: string;
};

/**
 * Titre Fraunces Black dont les lettres ondulent au survol.
 * Le texte reste lisible tel quel pour les lecteurs d'écran.
 */
export function GrooveTitle({ children, as: Tag = "h2", className }: Props) {
  const words = children.split(" ");
  let i = 0;
  return (
    <Tag className={cn("groove font-display-black", className)} aria-label={children}>
      {words.map((word, w) => (
        <Fragment key={w}>
          <span aria-hidden="true" className="word inline-block whitespace-nowrap">
            {Array.from(word).map((char, c) => (
              <span key={c} className="groove-letter" style={{ "--i": i++ } as CSSProperties}>
                {char}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
