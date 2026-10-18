import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScoresManager } from "@/components/admin/ScoresManager";
import { SongForm } from "@/components/admin/SongForm";
import { StructureEditor } from "@/components/admin/StructureEditor";
import { AdminLoading, ConfirmButton } from "@/components/admin/ui";
import { deleteSong } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";
import { scoreUrl } from "@/lib/supabase/public";
import type { Score, SongSection } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Morceau" };

export default function EditSongPage({ params, searchParams }: PageProps<"/admin/morceaux/[id]">) {
  return (
    <>
      <Link href="/admin/morceaux" className="text-sm font-semibold text-cream-dim hover:text-cream">
        ← Morceaux
      </Link>
      <Suspense fallback={<AdminLoading />}>
        <Editor params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Editor({ params, searchParams }: Pick<PageProps<"/admin/morceaux/[id]">, "params" | "searchParams">) {
  await requireAdmin();
  const { id } = await params;
  const created = (await searchParams).nouveau === "1";
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await createClient();
  const [{ data: song }, { data: all }] = await Promise.all([
    db.from("songs").select("*, sections:song_sections(*), scores(*)").eq("id", id).maybeSingle(),
    db.from("songs").select("style"),
  ]);
  if (!song) notFound();
  const sections = ((song as { sections: SongSection[] }).sections ?? []).sort((a, b) => a.position - b.position);
  const scores = ((song as { scores: Score[] }).scores ?? []).map((s) => ({ ...s, url: scoreUrl(s.file_path) }));
  const styles = [...new Set((all ?? []).map((s) => s.style).filter(Boolean))] as string[];

  return (
    <div className="mt-4 flex flex-col gap-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display-black text-4xl md:text-5xl">{song.title}</h1>
          {created ? <p className="mt-2 font-semibold text-mustard">Morceau créé. Marquez maintenant la structure et ajoutez les partitions.</p> : null}
        </div>
        {song.published ? (
          <Link href={`/musiciens/repertoire/${song.slug}`} target="_blank" className="text-sm font-semibold underline decoration-mustard underline-offset-4">
            Voir la page publique
          </Link>
        ) : null}
      </header>

      <section aria-labelledby="infos">
        <h2 id="infos" className="mb-6 font-display-black text-2xl md:text-3xl">
          Informations
        </h2>
        <SongForm key={song.id + song.slug} song={song} styles={styles} />
      </section>

      <section aria-labelledby="structure">
        <h2 id="structure" className="mb-2 font-display-black text-2xl md:text-3xl">
          Structure
        </h2>
        <p className="mb-6 text-cream-dim">Elle s&apos;affiche sous la vidéo et permet aux musiciens de sauter d&apos;une section à l&apos;autre.</p>
        <StructureEditor key={song.youtube_id ?? "sans-video"} songId={song.id} youtubeId={song.youtube_id} sections={sections} />
      </section>

      <section aria-labelledby="partitions">
        <h2 id="partitions" className="mb-6 font-display-black text-2xl md:text-3xl">
          Partitions
        </h2>
        <ScoresManager songId={song.id} slug={song.slug} scores={scores} />
      </section>

      <section className="rounded-3xl border border-orange/40 p-5">
        <h2 className="font-display-black text-xl">Supprimer le morceau</h2>
        <p className="mt-1 mb-4 text-sm text-cream-dim">Supprime aussi sa structure et ses partitions. Irréversible.</p>
        <ConfirmButton confirm={`Supprimer définitivement « ${song.title} » ?`} onConfirm={deleteSong.bind(null, song.id)}>
          Supprimer le morceau
        </ConfirmButton>
      </section>
    </div>
  );
}
