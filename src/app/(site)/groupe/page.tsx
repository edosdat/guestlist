import type { Metadata } from "next";
import { Doors } from "@/components/home/Doors";
import { Photo } from "@/components/media/Photo";
import { SolidarityBadge } from "@/components/ui/Badge";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { band } from "@/content/site";
import { getMembers, getSiteContent } from "@/lib/data";
import { mediaSrc } from "@/lib/media";

export async function generateMetadata(): Promise<Metadata> {
  const { about } = await getSiteContent();
  return { title: "Le groupe", description: about || band.intro };
}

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
        <GrooveTitle as="h1" className="text-mega">
          Le groupe
        </GrooveTitle>
        <p className="font-display-soft mt-8 max-w-[30ch] text-2xl leading-snug md:text-4xl">{content.about}</p>
      </header>

      <div className="container-tgl mt-14 md:mt-20">
        <Photo
          src={groupPhoto}
          alt="Les trois membres de The Guest List"
          priority
          tone={0}
          sizes="(min-width: 1408px) 1312px, 100vw"
          className="aspect-[4/5] rounded-[1.75rem] sm:aspect-[16/9]"
        />
      </div>

      {/* Le principe */}
      <section className="container-tgl grid gap-8 py-24 md:grid-cols-[1fr_1.4fr] md:gap-16 md:py-32">
        <h2 className="font-display-black text-title">Un trio, des invités</h2>
        <div className="max-w-[38rem] space-y-5 text-lg text-cream-dim">
          {band.concept.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <SolidarityBadge className="mt-4" />
        </div>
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
