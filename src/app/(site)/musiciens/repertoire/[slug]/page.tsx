import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Scores, type ScoreFile } from "@/components/songs/Scores";
import { SongPlayer } from "@/components/songs/SongPlayer";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { getSong, getSongs } from "@/lib/data";
import { keyName, TRANSPOSITIONS } from "@/lib/music";
import { scoreDownloadUrl, scoreUrl } from "@/lib/supabase/public";

export async function generateStaticParams() {
  const songs = await getSongs();
  // Cache Components exige au moins un paramètre ; les nouveaux morceaux sont rendus à la première visite
  return songs.length ? songs.map((s) => ({ slug: s.slug })) : [{ slug: "demo-afro-groove" }];
}

export async function generateMetadata({ params }: PageProps<"/musiciens/repertoire/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const song = await getSong(slug);
  if (!song) return { title: "Morceau introuvable" };
  const details = [song.style, song.key && `en ${keyName(song.key)}`, song.tempo && `${song.tempo} bpm`].filter(Boolean).join(", ");
  return {
    title: song.title,
    description: `${song.title}${details ? ` (${details})` : ""} : vidéo de travail, structure et partitions.`,
  };
}

function fileBase(slug: string) {
  return slug.replace(/^demo-/, "");
}

export default async function SongPage({ params }: PageProps<"/musiciens/repertoire/[slug]">) {
  const { slug } = await params;
  const song = await getSong(slug);
  if (!song) notFound();

  const scores: ScoreFile[] = [...song.scores]
    .sort((a, b) => (TRANSPOSITIONS[a.transposition]?.order ?? 9) - (TRANSPOSITIONS[b.transposition]?.order ?? 9))
    .map((s) => {
      const t = TRANSPOSITIONS[s.transposition];
      const fileName = `${fileBase(song.slug)}-${t?.file ?? s.transposition.toLowerCase()}.pdf`;
      return {
        id: s.id,
        short: t?.short ?? s.transposition,
        long: s.instrument_label || t?.long || s.transposition,
        url: scoreUrl(s.file_path),
        downloadUrl: scoreDownloadUrl(s.file_path, fileName),
        fileName,
      };
    });

  const facts = [
    { term: "Tonalité", value: song.key, detail: keyName(song.key) },
    { term: "Tempo", value: song.tempo ? `${song.tempo} bpm` : null },
    { term: "Feel", value: song.feel },
    { term: "Style", value: song.style, plain: true },
  ].filter((f) => f.value);

  return (
    <Page className="pt-8 pb-24 md:pt-12 md:pb-32">
      <div className="container-tgl">
        <Link
          href="/musiciens/repertoire"
          transitionTypes={["nav-back"]}
          className="inline-flex min-h-10 items-center gap-2 font-semibold text-cream-dim hover:text-cream"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Répertoire
        </Link>

        <header className="mt-6 mb-10 md:mb-14">
          <GrooveTitle as="h1" className="text-giant max-w-[16ch]">
            {song.title}
          </GrooveTitle>
          {song.artist_original && song.artist_original !== "Composition" ? (
            <p className="font-display-soft mt-3 text-xl text-cream-dim md:text-2xl">d&apos;après {song.artist_original}</p>
          ) : null}
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {facts.map((f) => (
              <div key={f.term}>
                <dt className="text-sm text-cream-dim">{f.term}</dt>
                <dd className={f.plain ? "text-lg font-semibold" : "tech mt-0.5 text-lg text-mustard"}>
                  {f.value}
                  {f.detail && f.detail !== f.value ? <span className="ml-2 font-sans text-sm text-cream-dim">{f.detail}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
          <SongPlayer youtubeId={song.youtube_id} title={song.title} sections={song.sections} tempo={song.tempo} />

          {song.notes ? (
            <aside aria-labelledby="notes-titre" className="lg:pt-2">
              <div className="rounded-[1.5rem] bg-cream p-6 text-ink md:p-8 lg:sticky lg:top-28">
                <h2 id="notes-titre" className="font-display-black text-2xl md:text-3xl">
                  Notes de jeu
                </h2>
                <p className="font-display-soft mt-4 text-xl leading-snug">{song.notes}</p>
              </div>
            </aside>
          ) : null}
        </div>

        <section aria-labelledby="partitions-titre" className="mt-20 md:mt-28">
          <h2 id="partitions-titre" className="font-display-black text-title mb-8">
            Partitions
          </h2>
          <Scores scores={scores} archiveName={`${fileBase(song.slug)}-partitions.zip`} />
        </section>
      </div>
    </Page>
  );
}
