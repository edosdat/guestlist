import type { Metadata } from "next";
import { Doors } from "@/components/home/Doors";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { band, groupPage } from "@/content/site";
import { getMembers, getSiteContent } from "@/lib/data";
import { mediaSrc } from "@/lib/media";

export const metadata: Metadata = {
  title: "Le groupe",
  description: `${groupPage.title} ${groupPage.lead}`,
};

export default async function GroupPage() {
  const [localGroupPhoto, members, content] = await Promise.all([
    mediaSrc("photo-groupe.jpg"),
    getMembers(),
    getSiteContent(),
  ]);
  const groupPhoto = content.photo_groupe || localGroupPhoto;
  // Photo : celle de l'admin (Supabase) sinon public/media/photo-membre-N.jpg
  const memberPhotos = await Promise.all(
    members.map((m) => m.photo_url ?? mediaSrc(`photo-membre-${m.position}.jpg`)),
  );

  return (
    <Page className="pt-28 md:pt-36">
      <header className="container-tgl">
        <GrooveTitle as="h1" className="text-giant max-w-[13ch]">
          {groupPage.title}
        </GrooveTitle>
        <p className="font-display-soft mt-8 max-w-[30ch] text-2xl leading-snug md:text-4xl">{groupPage.lead}</p>
        <ButtonLink href="/booking" size="lg" className="mt-10">
          Nous booker
        </ButtonLink>
      </header>

      <div className="container-tgl mt-14 md:mt-20">
        <Photo
          src={groupPhoto}
          alt="Les trois Sidemen"
          priority
          tone={0}
          sizes="(min-width: 1408px) 1312px, 100vw"
          className="aspect-[4/5] rounded-[1.75rem] sm:aspect-[16/9]"
        />
      </div>

      {/* Trois blocs de même importance */}
      <section aria-label="Les Sidemen en concert" className="container-tgl py-24 md:py-32">
        <div className="divide-y divide-ink-3 border-y border-ink-3">
          {groupPage.blocks.map((b, i) => (
            <div key={b.title} className="grid gap-5 py-10 md:grid-cols-[1fr_1.35fr] md:gap-16 md:py-14">
              <h2 className="font-display-black text-3xl leading-tight md:text-[2.75rem]">{b.title}</h2>
              <div className="font-display-soft max-w-[36rem] space-y-4 text-xl leading-snug text-cream-dim md:text-2xl">
                {b.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {i === groupPage.blocks.length - 1 ? (
                  <p className="pt-6 font-display text-[1.4rem] leading-snug font-bold text-cream not-italic [font-variation-settings:'SOFT'_100] md:text-[1.7rem]">
                    {groupPage.signature}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        <ButtonLink href="/booking" size="lg" className="mt-14">
          Nous booker
        </ButtonLink>
      </section>

      {/* Les membres, comme au dos d'une pochette */}
      <section aria-labelledby="membres" className="container-tgl pb-24 md:pb-32">
        <h2 id="membres" className="font-display-black text-title">
          Au dos de la pochette
        </h2>
        <ul className="mt-12 grid gap-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {members.map((m, i) => (
            <li key={m.id} className={i === 1 ? "lg:mt-20" : i === 2 ? "lg:mt-8" : undefined}>
              <Photo
                src={memberPhotos[i]}
                alt={`${m.name}, ${m.instrument.toLowerCase()}`}
                tone={i + 2}
                sizes="(min-width: 1024px) 28rem, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/5] rounded-[1.5rem]"
              />
              <p className="mt-5 font-semibold text-mustard">{m.instrument}</p>
              <h3 className="font-display-black mt-1 text-3xl">{m.name}</h3>
              {m.bio ? <p className="mt-2 max-w-[32ch] text-cream-dim">{m.bio}</p> : null}
            </li>
          ))}
        </ul>

        {/* Crédits façon dos de vinyle */}
        <dl className="mt-20 max-w-xl text-lg">
          {[...members.map((m) => [m.instrument, m.name]), ["Invités", "à chaque date, quelqu'un de nouveau"]].map(
            ([role, who]) => (
              <div key={role} className="flex items-baseline gap-3 py-1.5">
                <dt className="shrink-0 font-semibold">{role}</dt>
                <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-0.3em] border-b-2 border-dotted border-cream-dim/40" />
                <dd className="text-right text-cream-dim">{who}</dd>
              </div>
            ),
          )}
        </dl>
      </section>

      {/* Influences */}
      <section aria-labelledby="influences" className="bg-cream py-24 text-ink md:py-32">
        <div className="container-tgl">
          <h2 id="influences" className="font-display-soft text-2xl md:text-3xl">
            Ce qu&apos;on écoute en boucle
          </h2>
          <ul className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            {band.influences.artists.map((a, i) => (
              <li key={a} className="font-display-black text-giant flex items-center gap-x-6">
                {a}
                {i < band.influences.artists.length - 1 ? (
                  <span aria-hidden="true" className="inline-block size-[0.28em] shrink-0 rounded-full bg-orange" />
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xl">
            Et beaucoup d&apos;{band.influences.styles.join(", ").replace(/, ([^,]*)$/, " et $1")}.
          </p>
          <p className="mt-10 max-w-[44ch] border-l-4 border-orange pl-5 text-lg">{band.influences.note}</p>
        </div>
      </section>

      <Doors />
    </Page>
  );
}
