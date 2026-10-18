import type { Metadata } from "next";
import Link from "next/link";
import { GigRow } from "@/components/gigs/GigRow";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { getAgenda } from "@/lib/data";
import { gigDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Agenda",
  description: "Les prochains concerts de The Guest List, à Toulouse et ailleurs.",
};

export default async function AgendaPage() {
  const { upcoming, past } = await getAgenda();
  const seeking = upcoming.some((g) => g.seeking_guests);

  return (
    <Page className="pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="container-tgl">
        <header className="mb-12 md:mb-16">
          <GrooveTitle as="h1" className="text-mega">
            Agenda
          </GrooveTitle>
        </header>

        <section aria-labelledby="a-venir">
          <h2 id="a-venir" className="sr-only">
            Dates à venir
          </h2>
          {upcoming.length ? (
            <div className="border-b border-ink-3">
              {upcoming.map((g, i) => (
                <GigRow key={g.id} gig={g} highlight={i === 0} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-ink-2 p-8">
              <p className="text-lg">Pas de date annoncée pour l&apos;instant. Le bon moment pour nous programmer.</p>
              <ButtonLink href="/booking" className="mt-5">
                Nous booker
              </ButtonLink>
            </div>
          )}
          {seeking ? (
            <p className="mt-8 text-cream-dim">
              Musicien ? Certaines dates cherchent encore des invités :{" "}
              <Link href="/musiciens/dates" className="font-semibold text-cream underline decoration-mustard decoration-2 underline-offset-4">
                voir les dates ouvertes
              </Link>
              .
            </p>
          ) : null}
        </section>

        {past.length ? (
          <section aria-labelledby="passees" className="mt-20 md:mt-28">
            <h2 id="passees" className="font-display-black text-3xl md:text-4xl">
              Déjà joué
            </h2>
            <ul className="mt-6 divide-y divide-ink-3 border-y border-ink-3 text-cream-dim">
              {past.map((g) => {
                const d = gigDate(g.date);
                return (
                  <li key={g.id} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3 sm:grid-cols-[10rem_1fr]">
                    <time dateTime={g.date} className="tech">
                      {d.day} {d.month} {d.year}
                    </time>
                    <span>
                      <span className="font-semibold text-cream">{g.venue}</span>
                      {g.city ? `, ${g.city}` : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </Page>
  );
}
