import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { SolidarityBadge } from "@/components/ui/Badge";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { musicians } from "@/content/site";

export const metadata: Metadata = {
  title: "Jouer avec nous",
  description: musicians.intro,
};

export default function MusiciansHome() {
  return (
    <Page className="pt-10 pb-24 md:pt-16 md:pb-32">
      <header className="container-tgl">
        <GrooveTitle as="h1" className="text-giant max-w-[12ch]">
          Jouer avec nous
        </GrooveTitle>
        <p className="mt-6 max-w-[36rem] text-lg text-cream-dim md:text-xl">
          {musicians.intro}
        </p>
      </header>

      {/* Les étapes : c'est une vraie séquence, d'où la numérotation */}
      <div className="container-tgl mt-16 md:mt-24">
        <ol className="grid gap-px overflow-hidden rounded-[1.75rem] bg-ink-3 ring-1 ring-ink-3 md:grid-cols-3">
          {musicians.steps.map((step, i) => (
            <li
              key={step.title}
              className="flex flex-col gap-4 bg-ink p-6 md:p-8"
            >
              <span
                className="font-display-black text-6xl leading-none text-mustard"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <h2 className="font-display-black text-2xl md:text-3xl">
                {step.title}
              </h2>
              <p className="text-cream-dim">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>

      <section className="container-tgl mt-20 grid gap-10 md:mt-28 md:grid-cols-[1fr_1.3fr] md:gap-16">
        <h2 className="font-display-black text-title">Préparer un morceau</h2>
        <ul className="space-y-5 text-lg">
          {musicians.prepare.map((p) => (
            <li key={p} className="flex gap-4">
              <span
                aria-hidden="true"
                className="mt-2.5 size-2.5 shrink-0 rounded-full bg-orange"
              />
              <span className="text-cream-dim">{p}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-tgl mt-20 md:mt-28">
        <div className="grid gap-8 rounded-[1.75rem] bg-green p-6 md:grid-cols-[1.2fr_1fr] md:items-end md:p-12">
          <div>
            <h2 className="font-display-black text-title">
              {musicians.solidarity.title}
            </h2>
            <p className="mt-5 max-w-[34rem] text-lg text-cream/90">
              {musicians.solidarity.body}
            </p>
          </div>
          <SolidarityBadge className="justify-self-start bg-ink/40 md:justify-self-end" />
        </div>
      </section>

      <div className="container-tgl mt-16 flex flex-wrap gap-3">
        <ButtonLink href="/musiciens/repertoire" size="lg">
          Voir le répertoire
        </ButtonLink>
        <ButtonLink href="/musiciens/dates" size="lg" variant="secondary">
          Voir les dates ouvertes
        </ButtonLink>
      </div>
    </Page>
  );
}
