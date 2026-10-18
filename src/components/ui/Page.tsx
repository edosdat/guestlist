import { ViewTransition, type ReactNode } from "react";

/**
 * Enveloppe de page : anime l'entrée et la sortie lors des navigations.
 * À placer dans chaque page.tsx (les layouts persistent, ils n'animent pas).
 */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="contenu" className={className}>
        {children}
      </main>
    </ViewTransition>
  );
}
