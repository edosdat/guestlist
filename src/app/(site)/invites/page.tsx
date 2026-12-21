import type { Metadata } from "next";
import Image from "next/image";
import { GuestsWall } from "@/components/guests/GuestsWall";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { guestsPage } from "@/content/site";
import { caveat } from "@/lib/font-hand";
import hotSeat from "../../../../public/media/hot-seat.png";

export const metadata: Metadata = {
  title: "Jouer avec nous",
  description: `${guestsPage.title} ${guestsPage.lead}`,
};

/** Point d'entrée réel de la candidature : formulaire des dates ouvertes. */
const APPLY_HREF = "/musiciens/dates#candidature";

export default function GuestsPage() {
  const p = guestsPage;
  return (
    <Page className={caveat.variable}>
      {/* Ouverture : la chaise sous le spot, texte à gauche */}
      <section className="relative isolate flex flex-col overflow-hidden pt-[50svh] pb-14 md:min-h-[46rem] md:justify-center md:pt-28 md:pb-20 lg:min-h-svh">
        {/* Mobile : la photo en haut, chaise bien visible, le texte dessous. Ordinateur : photo en fond */}
        <div className="absolute inset-x-0 top-0 -z-10 h-[62svh] md:inset-0 md:h-auto">
          <Image
            src={hotSeat}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="100vw"
            className="object-cover object-[80%_center] md:object-center"
          />
          {/* Haut assombri : le spot ne gêne pas la lecture du menu */}
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.8),transparent_22%_55%,var(--tgl-ink)_98%)] md:bg-[linear-gradient(to_bottom,rgb(0_0_0/0.85),transparent_20%),linear-gradient(to_right,var(--tgl-ink)_10%,rgb(0_0_0/0.55)_45%,transparent_70%)]" />
        </div>
        <div className="container-tgl">
          <div className="max-w-[40rem] md:max-w-[34rem] lg:max-w-[40rem]">
            <GrooveTitle as="h1" className="text-giant text-cream">
              {p.title}
            </GrooveTitle>
            <p className="font-display-soft mt-6 max-w-[28ch] text-2xl leading-snug text-cream md:text-3xl">{p.lead}</p>
            <ButtonLink href={APPLY_HREF} size="lg" className="mt-10">
              {p.cta}
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* L'objection, notée au crayon, et notre réponse */}
      <section className="container-tgl pt-24 pb-24 md:pt-32 md:pb-32">
        <blockquote className="max-w-[30ch] -rotate-1 [font-family:var(--font-hand)] text-[clamp(1.9rem,4.4vw,3.25rem)] leading-[1.15] font-medium text-mustard">
          <p>{p.quote}</p>
        </blockquote>
        <p className="mt-14 text-xl text-cream-dim md:text-2xl">
          {p.answerIntro} <span className="font-display-soft text-cream">{p.answer}</span>
        </p>
        <GrooveTitle as="h2" className="text-giant mt-6 max-w-[12ch] text-cream">
          {p.motto}
        </GrooveTitle>

        <div className="mt-16 grid gap-12 md:mt-20 md:grid-cols-2 md:gap-16 lg:grid-cols-3 lg:gap-12">
          {p.blocks.map((b) => (
            <div key={b.title} className="border-t border-ink-3 pt-8">
              <h3 className="font-display-black text-3xl leading-tight md:text-4xl">{b.title}</h3>
              <p className="mt-5 max-w-[34rem] text-lg text-cream-dim md:text-xl">{b.body}</p>
            </div>
          ))}
          <div className="border-t border-ink-3 pt-8">
            <h3 className="font-display-black text-3xl leading-tight md:text-4xl">{p.program.title}</h3>
            <p className="mt-5 max-w-[34rem] text-lg text-cream-dim md:text-xl">{p.program.body}</p>
            <ButtonLink href="/musiciens/repertoire" variant="ghost" className="mt-6 text-lg">
              {p.program.listen}
            </ButtonLink>
          </div>
        </div>

      </section>

      {/* Ceux qui ont déjà pris la chaise */}
      <section aria-label={p.wallTitle} className="pb-24 md:pb-32">
        <GuestsWall title={p.wallTitle} as="h2" emptyHref={APPLY_HREF} />
        <div className="container-tgl mt-16 md:mt-20">
          <ButtonLink href={APPLY_HREF} size="lg">
            {p.cta}
          </ButtonLink>
        </div>
      </section>
    </Page>
  );
}
