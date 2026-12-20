import type { Metadata } from "next";
import Image from "next/image";
import { GuestsWall } from "@/components/guests/GuestsWall";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { guestsPage } from "@/content/site";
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
    <Page>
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

      {/* L'objection qu'on entend souvent, et notre réponse */}
      <section className="container-tgl pt-24 pb-24 md:pt-32 md:pb-32">
        <figure className="max-w-[36rem] border-l-2 border-mustard pl-6 md:pl-8">
          <blockquote className="font-display-soft text-2xl leading-snug text-cream-dim md:text-3xl">
            <p>{p.quote}</p>
          </blockquote>
          <figcaption className="mt-4 text-sm text-cream-dim/80">{p.quoteBy}</figcaption>
        </figure>
        <p className="mt-16 text-xl text-cream md:mt-20 md:text-2xl">{p.answer}</p>
        <GrooveTitle as="h2" className="text-giant mt-4 max-w-[12ch] text-cream">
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
