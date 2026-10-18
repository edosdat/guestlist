import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { Tag } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Morceaux" };

export default function SongsAdminPage() {
  return (
    <>
      <AdminHeader title="Morceaux" intro="Le répertoire de l'espace musiciens : vidéo de travail, structure, partitions.">
        <ButtonLink href="/admin/morceaux/nouveau">Nouveau morceau</ButtonLink>
      </AdminHeader>
      <Suspense fallback={<AdminLoading />}>
        <SongsList />
      </Suspense>
    </>
  );
}

async function SongsList() {
  await requireAdmin();
  const db = await createClient();
  const { data, error } = await db.from("songs").select("*, sections:song_sections(id), scores(transposition)").order("title");
  if (error) return <p className="text-orange-hot">Impossible de charger les morceaux : {error.message}</p>;
  type Row = (typeof data)[number] & { sections: { id: string }[]; scores: { transposition: string }[] };
  const songs = data as Row[];
  if (!songs.length) return <p className="rounded-3xl bg-ink-2 p-6 text-cream-dim">Aucun morceau. Commencez par « Nouveau morceau ».</p>;

  return (
    <ul className="flex flex-col gap-3">
      {songs.map((s) => (
        <li key={s.id}>
          <Link
            href={`/admin/morceaux/${s.id}`}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-3xl bg-ink-2 p-5 ring-1 ring-ink-3 transition-colors hover:ring-mustard"
          >
            <span className="min-w-0 basis-full sm:basis-auto sm:flex-1">
              <span className="block font-display-black text-2xl">{s.title}</span>
              <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-cream-dim">
                {s.style ? <span>{s.style}</span> : null}
                {s.key ? <span className="tech text-mustard">{s.key}</span> : null}
                {s.tempo ? <span className="tech text-mustard">{s.tempo} bpm</span> : null}
              </span>
            </span>
            <span className="flex flex-wrap gap-2 text-sm">
              <Tag tone={s.youtube_id ? "cream" : "orange"}>{s.youtube_id ? "Vidéo" : "Sans vidéo"}</Tag>
              <Tag tone={s.sections.length ? "cream" : "orange"}>{s.sections.length} section{s.sections.length > 1 ? "s" : ""}</Tag>
              <Tag tone={s.scores.length ? "cream" : "orange"}>{s.scores.length} partition{s.scores.length > 1 ? "s" : ""}</Tag>
              {!s.published ? <Tag tone="mustard">Brouillon</Tag> : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
