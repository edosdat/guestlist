import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { RequestedPath } from "./RequestedPath";

/** Page 404 : la liste de la porte, et la page demandée n'y est pas. */
export function NotFoundContent() {
  const list = [
    { who: "Basse", ok: true },
    { who: "Batterie", ok: true },
    { who: "Saxophone", ok: true },
    { who: "L'invité du soir", ok: true },
  ];
  return (
    <main id="contenu" className="container-tgl flex flex-1 flex-col justify-center gap-12 pt-32 pb-24 md:flex-row md:items-center md:gap-20">
      <div className="max-w-xl">
        <GrooveTitle as="h1" className="text-giant">
          Pas sur la liste.
        </GrooveTitle>
        <p className="mt-6 text-lg text-cream-dim">
          Le videur est formel : personne de ce nom ici ce soir. La page a peut-être changé d&apos;adresse, ou n&apos;a jamais
          existé, ce qui arrive aussi aux meilleurs morceaux.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg">
            Revenir à l&apos;accueil
          </ButtonLink>
          <ButtonLink href="/agenda" size="lg" variant="secondary">
            Voir l&apos;agenda
          </ButtonLink>
        </div>
      </div>

      <figure className="w-full max-w-sm rotate-2 rounded-[1.25rem] bg-cream p-6 text-ink shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] md:p-8">
        <figcaption className="font-display-black border-b-2 border-ink pb-3 text-2xl">Liste de ce soir</figcaption>
        <ul className="mt-4 space-y-2 text-lg">
          {list.map((l) => (
            <li key={l.who} className="flex items-center justify-between gap-4">
              <span>{l.who}</span>
              <span aria-label="présent" className="font-bold text-green">
                ✓
              </span>
            </li>
          ))}
          <li className="flex items-center justify-between gap-4 pt-2">
            <span className="tech min-w-0 truncate text-base text-orange line-through decoration-2">
              <Suspense fallback="cette page">
                <RequestedPath />
              </Suspense>
            </span>
            <span aria-label="absent" className="font-bold text-orange">
              ✗
            </span>
          </li>
        </ul>
        <p className="font-display-soft mt-6 text-ink/70">Inconnue au bataillon.</p>
      </figure>
    </main>
  );
}
