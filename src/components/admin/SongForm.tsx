"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { saveSong } from "@/lib/admin/actions";
import { slugify, youtubeIdFrom } from "@/lib/admin/utils";
import type { Song } from "@/lib/supabase/types";
import { ResultMessage, Toggle } from "./ui";

const KEYS = ["C", "Cm", "Db", "C#m", "D", "Dm", "Eb", "Ebm", "E", "Em", "F", "Fm", "F#", "F#m", "G", "Gm", "Ab", "G#m", "A", "Am", "Bb", "Bbm", "B", "Bm"];

export function SongForm({ song, styles }: { song?: Song; styles: string[] }) {
  const [result, action, pending] = useActionState(saveSong, null);
  const [title, setTitle] = useState(song?.title ?? "");
  const [slug, setSlug] = useState(song?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(song));
  const [youtube, setYoutube] = useState(song?.youtube_id ? `https://www.youtube.com/watch?v=${song.youtube_id}` : "");
  const ytId = youtubeIdFrom(youtube);
  const [thumbFailed, setThumbFailed] = useState<string | null>(null);
  const e = result?.errors ?? {};
  const shownSlug = slugTouched ? slug : slugify(title);

  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      {song ? <input type="hidden" name="id" value={song.id} /> : null}
      <Input
        label="Titre"
        name="title"
        required
        value={title}
        onChange={(ev) => setTitle(ev.target.value)}
        error={e.title}
        className="sm:col-span-2"
      />
      <Input
        label="Adresse de la page"
        name="slug"
        value={shownSlug}
        onChange={(ev) => {
          setSlugTouched(true);
          setSlug(ev.target.value);
        }}
        error={e.slug}
        hint={`/musiciens/repertoire/${slugify(shownSlug) || "…"}`}
        className="sm:col-span-2"
      />

      <div className="flex flex-col gap-3 sm:col-span-2">
        <Input
          label="Vidéo de travail (lien YouTube)"
          name="youtube"
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=…"
          value={youtube}
          onChange={(ev) => setYoutube(ev.target.value)}
          error={e.youtube ?? (youtube && !ytId ? "Lien non reconnu pour l'instant." : undefined)}
          hint={ytId ? <span>Identifiant détecté : <span className="tech text-mustard">{ytId}</span></span> : "Collez l'adresse de la vidéo, l'identifiant est extrait automatiquement."}
        />
        {ytId && thumbFailed !== ytId ? (
          <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-xl bg-ink-3">
            <Image
              src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
              alt="Miniature de la vidéo"
              fill
              unoptimized
              onError={() => setThumbFailed(ytId)}
              className="object-cover"
            />
          </div>
        ) : null}
      </div>

      <Input label="Morceau original" name="artist_original" defaultValue={song?.artist_original ?? ""} hint="« Composition », ou l'artiste d'origine pour une reprise." />
      <Input label="Style" name="style" list="styles-existants" defaultValue={song?.style ?? ""} hint="Sert de filtre dans le répertoire." />
      <datalist id="styles-existants">
        {styles.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <Input label="Tonalité" name="key" list="tonalites" defaultValue={song?.key ?? ""} hint="Notation anglaise : Dm, F, Bb…" />
      <datalist id="tonalites">
        {KEYS.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      <Input label="Tempo (bpm)" name="tempo" type="number" inputMode="numeric" min={30} max={300} defaultValue={song?.tempo ?? ""} error={e.tempo} />
      <Input label="Feel" name="feel" defaultValue={song?.feel ?? ""} hint="Straight 16ths, swing léger…" className="sm:col-span-2" />
      <Textarea label="Notes de jeu" name="notes" rows={4} defaultValue={song?.notes ?? ""} className="sm:col-span-2" hint="Ce qui ne s'écrit pas : qui relance, combien de tours de solo…" />
      <div className="sm:col-span-2">
        <Toggle name="published" label="Publié dans le répertoire" hint="Décoché, le morceau reste invisible pour les visiteurs." defaultChecked={song?.published ?? true} />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Enregistrement…" : song ? "Enregistrer" : "Créer le morceau"}
        </Button>
        <ResultMessage result={result} />
      </div>
    </form>
  );
}
