import type { Metadata } from "next";
import { RepertoireBrowser } from "@/components/songs/RepertoireBrowser";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { getSongs } from "@/lib/data";

export const metadata: Metadata = {
  title: "Répertoire",
  description: "Les morceaux de The Guest List : vidéos de travail, structures et partitions par instrument.",
};

export default async function RepertoirePage() {
  const songs = await getSongs();
  return (
    <Page className="pt-10 pb-24 md:pt-16 md:pb-32">
      <div className="container-tgl">
        <header className="mb-10 md:mb-14">
          <GrooveTitle as="h1" className="text-giant">
            Répertoire
          </GrooveTitle>
          <p className="mt-5 max-w-[36rem] text-lg text-cream-dim">
            Chaque morceau a sa vidéo de travail, sa structure minutée et ses partitions en ut, si bémol, mi bémol et clé de fa.
          </p>
        </header>
        {songs.length ? (
          <RepertoireBrowser
            songs={songs.map((s) => ({
              slug: s.slug,
              title: s.title,
              style: s.style,
              key: s.key,
              tempo: s.tempo,
              feel: s.feel,
              cover_url: s.cover_url,
              transpositions: s.transpositions,
            }))}
          />
        ) : (
          <p className="rounded-3xl bg-ink-2 p-8 text-lg">Le répertoire arrive très bientôt.</p>
        )}
      </div>
    </Page>
  );
}
