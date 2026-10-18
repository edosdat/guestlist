import type { Metadata } from "next";
import { LiteYouTube } from "@/components/media/LiteYouTube";
import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { getVideos } from "@/lib/data";

export const metadata: Metadata = {
  title: "Vidéos",
  description: "The Guest List en concert : une sélection de lives.",
};

export default async function VideosPage() {
  const videos = await getVideos();
  const [first, ...rest] = videos;

  return (
    <Page className="pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="container-tgl">
        <header className="mb-12 md:mb-16">
          <GrooveTitle as="h1" className="text-mega">
            Vidéos
          </GrooveTitle>
        </header>

        {first ? (
          <>
            <figure>
              <LiteYouTube id={first.youtubeId} title={first.title} priority />
              <figcaption className="mt-4">
                <span className="font-display-black text-2xl md:text-3xl">{first.title}</span>
                {first.caption ? <span className="mt-1 block text-cream-dim">{first.caption}</span> : null}
              </figcaption>
            </figure>
            {rest.length ? (
              <ul className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2">
                {rest.map((v) => (
                  <li key={v.youtubeId}>
                    <figure>
                      <LiteYouTube id={v.youtubeId} title={v.title} />
                      <figcaption className="mt-3">
                        <span className="font-display-black text-xl">{v.title}</span>
                        {v.caption ? <span className="mt-1 block text-sm text-cream-dim">{v.caption}</span> : null}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            ) : null}
          </>
        ) : (
          <div className="rounded-3xl bg-ink-2 p-8 md:p-10">
            <p className="text-lg">Les premières vidéos de concert arrivent bientôt.</p>
            <p className="mt-2 text-cream-dim">En attendant, le mieux reste de nous voir en vrai. Le son est meilleur et la caméra ne tremble pas.</p>
            <ButtonLink href="/agenda" className="mt-6">
              Voir l&apos;agenda
            </ButtonLink>
          </div>
        )}
      </div>
    </Page>
  );
}
