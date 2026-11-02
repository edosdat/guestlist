import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentForm, type ContentField } from "@/components/admin/ContentForm";
import { HeroFraming } from "@/components/admin/HeroFraming";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { MemberForm } from "@/components/admin/MemberForm";
import { NewMember } from "@/components/admin/NewItem";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { band, guestsWall, home } from "@/content/site";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Contenus" };

const TEXTS: ContentField[] = [
  { key: "hero_tagline", label: "Accroche de l'accueil", hint: "Une phrase, sous le nom du groupe.", placeholder: home.tagline },
  { key: "about", label: "Présentation (page « Le groupe »)", multiline: true, rows: 3, placeholder: band.intro },
  { key: "guests_intro", label: "Texte du mur des invités", multiline: true, rows: 2, hint: "Sous le titre de la page « Le mur des invités ».", placeholder: guestsWall.intro },
  { key: "guests_home_title", label: "Titre des invités sur l'accueil", placeholder: guestsWall.homeTitle },
  {
    key: "videos",
    label: "Vidéos de concert (page « Vidéos »)",
    multiline: true,
    rows: 5,
    hint: "Une vidéo par ligne : lien YouTube | titre | lieu, date. La première est mise en avant.",
    placeholder: "https://youtu.be/xxxxxxxxxxx | Live au Bijou | Toulouse, mars 2026",
  },
];

export default function ContentPage() {
  return (
    <>
      <AdminHeader title="Contenus" intro="Textes, médias et membres du groupe. Les changements sont en ligne dès l'enregistrement." />
      <Suspense fallback={<AdminLoading />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireAdmin();
  const db = await createClient();
  const [{ data: rows }, { data: members }] = await Promise.all([
    db.from("site_content").select("key, value"),
    db.from("members").select("*").order("position"),
  ]);
  const values = Object.fromEntries((rows ?? []).map((r) => [r.key, r.value]));

  return (
    <div className="flex flex-col gap-14">
      <section aria-labelledby="textes">
        <h2 id="textes" className="mb-6 font-display-black text-2xl md:text-3xl">
          Textes
        </h2>
        <ContentForm fields={TEXTS} values={values} />
      </section>

      <section aria-labelledby="medias">
        <h2 id="medias" className="mb-6 font-display-black text-2xl md:text-3xl">
          Médias
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <MediaUploader contentKey="hero_video" label="Vidéo d'accueil" hint="MP4 léger, 15 à 30 s, sans le son au départ." accept="video/mp4" maxMb={50} value={values.hero_video ?? ""} kind="video" />
          <HeroFraming video={values.hero_video ?? ""} poster={values.hero_poster ?? ""} value={values.hero_video_focus ?? ""} />
          <MediaUploader contentKey="hero_poster" label="Image de la vidéo d'accueil" hint="Affichée avant le chargement de la vidéo (paysage)." accept="image/jpeg,image/png,image/webp,image/avif" maxMb={10} value={values.hero_poster ?? ""} />
          <MediaUploader contentKey="photo_groupe" label="Photo du groupe" hint="Grande photo de la page « Le groupe » (paysage)." accept="image/jpeg,image/png,image/webp,image/avif" maxMb={10} value={values.photo_groupe ?? ""} />
          <MediaUploader contentKey="photos_live" label="Photos de concert" hint="Les 4 premières s'affichent sur l'accueil." accept="image/jpeg,image/png,image/webp,image/avif" maxMb={10} value={values.photos_live ?? ""} multiple />
        </div>
      </section>

      <section aria-labelledby="membres">
        <h2 id="membres" className="mb-6 font-display-black text-2xl md:text-3xl">
          Membres
        </h2>
        <div className="flex flex-col gap-4">
          {(members ?? []).map((m, i, list) => (
            <div key={m.id} className="rounded-3xl bg-ink-2 p-5 ring-1 ring-ink-3">
              <MemberForm member={m} first={i === 0} last={i === list.length - 1} />
            </div>
          ))}
          <NewMember />
        </div>
      </section>
    </div>
  );
}
