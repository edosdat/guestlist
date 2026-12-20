import { EmptyFrame, Polaroid } from "@/components/guests/Polaroid";
import { Doors } from "@/components/home/Doors";
import { HeroVideo } from "@/components/home/HeroVideo";
import { HotSeat } from "@/components/home/HotSeat";
import { Photo } from "@/components/media/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { guestsWall, home } from "@/content/site";
import { getGuests, getSiteContent } from "@/lib/data";
import { livePhotos, mediaSrc } from "@/lib/media";
import { heroFocus } from "@/lib/media-focus";

/** Section photos de l'accueil masquée pour l'instant : passer à true pour la remettre. */
const SHOW_PHOTOS = false;
/** Rangée « derniers invités » (mur des invités) masquée avec le mur : passer à true pour la remettre. */
const SHOW_GUESTS_WALL = false;

const photoFrames = [
  "aspect-[4/5] w-[68vw] sm:w-[19rem] -rotate-2",
  "aspect-[3/4] w-[60vw] sm:w-[16rem] rotate-1 sm:mt-14",
  "aspect-[4/5] w-[68vw] sm:w-[20rem] -rotate-1",
  "aspect-[1/1] w-[64vw] sm:w-[17rem] rotate-2 sm:mt-8",
];

export default async function Home() {
  const [localVideo, localPoster, localPhotos, content, guests] = await Promise.all([
    mediaSrc("hero.mp4"),
    mediaSrc("hero-poster.jpg"),
    livePhotos(),
    getSiteContent(),
    getGuests(),
  ]);
  // Les médias envoyés depuis l'admin passent avant les fichiers de public/media
  const video = content.hero_video || localVideo;
  const poster = content.hero_poster || localPoster;
  const adminPhotos = (content.photos_live ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const photos = adminPhotos.length ? adminPhotos : localPhotos;
  const gallery = photos.length ? photos : [null, null, null, null];

  return (
    <Page>
      {/* Hero */}
      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-12 md:pb-16">
        <HeroVideo src={video} poster={poster} focus={heroFocus(content.hero_video_focus)} />
        <div className="container-tgl relative">
          <GrooveTitle as="h1" className="hero-title text-mega max-w-[11ch] text-cream">
            Les Sidemen
          </GrooveTitle>
          <p className="hero-fade mt-6 max-w-md text-lg text-cream md:max-w-none md:text-xl">{content.hero_tagline}</p>
          <div className="hero-fade mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/booking" size="lg">
              Nous booker
            </ButtonLink>
            <ButtonLink href="/invites" size="lg" variant="secondary">
              Jouer avec nous
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Le principe */}
      {/* Le disque (Vinyl) n'est plus affiché ici : la photo de la chaise le remplace. */}
      <section className="relative overflow-hidden py-24 md:py-36">
        <div className="container-tgl relative">
          <h2 aria-label={`${home.principle.lead} ${home.principle.name}`}>
            <span aria-hidden="true" className="block [font-family:var(--font-display)] text-[clamp(1.375rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-[-0.01em] [font-variation-settings:'SOFT'_100] text-cream">{home.principle.lead}</span>
            <GrooveTitle as="span" className="mt-2 block text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-cream">
              {home.principle.name}
            </GrooveTitle>
          </h2>
          <div className="mt-10 grid gap-12 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:items-end md:gap-14">
            <div className="space-y-8">
              <p className="font-display-soft text-[clamp(1.75rem,3.6vw,3rem)] leading-[1.1] text-cream">
                {home.principle.statement}
              </p>
              <ButtonLink href="/groupe" variant="ghost" className="mt-2 text-lg">
                Découvrir le groupe
              </ButtonLink>
            </div>
            {/* Une photo de concert (la première de l'admin) ; la chaise reste pour la page artistes */}
            {photos[0] ? (
              <Photo
                src={photos[0]}
                alt="Les Sidemen en concert"
                tone={0}
                sizes="(min-width: 1408px) 700px, (min-width: 768px) 52vw, 100vw"
                className="aspect-[4/3] overflow-hidden rounded-[1.5rem]"
              />
            ) : (
              <HotSeat sizes="(min-width: 1408px) 700px, (min-width: 768px) 52vw, 100vw" />
            )}
          </div>
        </div>
      </section>

      {/* Photos : posées comme des tirages (masquées pour l'instant) */}
      {SHOW_PHOTOS ? (
        <section aria-label="Photos de concert" className="pb-24 md:pb-36">
        <ul className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pt-4 pb-8 [scrollbar-width:none] sm:justify-center sm:overflow-visible">
          {gallery.slice(0, 4).map((src, i) => (
            <li key={src ?? i} className="shrink-0 snap-center">
              <Photo
                src={src}
                alt={`Les Sidemen en concert, photo ${i + 1}`}
                tone={i}
                sizes="(min-width: 640px) 20rem, 68vw"
                className={`${photoFrames[i % photoFrames.length]} rounded-[1.25rem] shadow-[0_20px_40px_-12px_rgb(0_0_0/0.6)]`}
              />
            </li>
          ))}
        </ul>
        </section>
      ) : null}

      {/* Les derniers invités (dès qu'il y en a) */}
      {SHOW_GUESTS_WALL && guests.length ? (
        <section aria-labelledby="derniers-invites" className="pb-24 md:pb-36">
          <div className="container-tgl flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <h2 id="derniers-invites" className="font-display-black text-title max-w-[16ch]">
              {content.guests_home_title || guestsWall.homeTitle}
            </h2>
            <ButtonLink href="/invites" variant="ghost" className="text-lg">
              Voir le mur des invités
            </ButtonLink>
          </div>
          <ul className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[var(--gutter)] pt-4 pb-8 [scrollbar-width:none] md:justify-center md:gap-8 md:overflow-visible">
            {guests.slice(0, 4).map((g, i) => (
              <li key={g.id} className="w-[46vw] shrink-0 snap-center md:w-60 lg:w-64">
                <Polaroid guest={g} index={i} compact />
              </li>
            ))}
            {guests.length < 4 ? (
              <li className="w-[46vw] shrink-0 snap-center md:w-60 lg:w-64">
                <EmptyFrame index={guests.length} href="/invites" title="Tout le mur" text="Voir tous nos invités." />
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {/* Pour les programmateurs */}
      <section className="pb-24 md:pb-36">
        <div className="container-tgl grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="font-display-black text-title max-w-[14ch]">{home.forVenues.title}</h2>
          <dl className="divide-y divide-ink-3 border-y border-ink-3">
            {home.forVenues.items.map((item) => (
              <div key={item.term} className="grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="font-semibold text-mustard">{item.term}</dt>
                <dd className="text-cream">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Doors />
    </Page>
  );
}
