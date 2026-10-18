"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { removeMedia, setContentValue } from "@/lib/admin/actions";
import { storagePath } from "@/lib/admin/utils";
import { createClient } from "@/lib/supabase/client";

const BUCKET_PREFIX = "/storage/v1/object/public/media/";

function pathFromUrl(url: string) {
  const i = url.indexOf(BUCKET_PREFIX);
  return i >= 0 ? decodeURIComponent(url.slice(i + BUCKET_PREFIX.length)) : "";
}

/**
 * Envoi d'images ou de vidéo dans le bucket « media », URL rangée dans site_content[contentKey].
 * En mode multiple, la valeur est une liste d'URL (une par ligne).
 */
export function MediaUploader({
  contentKey,
  label,
  hint,
  accept,
  maxMb,
  multiple,
  value,
  kind = "image",
}: {
  contentKey: string;
  label: string;
  hint?: string;
  accept: string;
  maxMb: number;
  multiple?: boolean;
  value: string;
  kind?: "image" | "video";
}) {
  const urls = value.split("\n").map((s) => s.trim()).filter(Boolean);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const supabase = createClient();
    const added: string[] = [];
    const list = Array.from(files).slice(0, multiple ? 20 : 1);
    for (const [i, file] of list.entries()) {
      if (file.size > maxMb * 1024 * 1024) {
        setError(`${file.name} dépasse ${maxMb} Mo.`);
        continue;
      }
      setProgress(`Envoi ${i + 1}/${list.length}…`);
      const path = storagePath(contentKey, file.name);
      const { error: upError } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, upsert: false });
      if (upError) {
        setError(`Envoi impossible : ${upError.message}`);
        continue;
      }
      added.push(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    }
    setProgress(null);
    if (!added.length) return;
    const next = multiple ? [...urls, ...added] : added.slice(0, 1);
    start(async () => {
      const r = await setContentValue(contentKey, next.join("\n"));
      if (!r.ok) setError(r.message ?? "Échec de l'enregistrement.");
      // Ancien fichier remplacé : on le retire du stockage
      if (!multiple && r.ok && urls[0]) await removeMedia(pathFromUrl(urls[0]));
    });
    if (input.current) input.current.value = "";
  }

  function remove(url: string) {
    if (!window.confirm("Retirer ce fichier du site ?")) return;
    start(async () => {
      const r = await setContentValue(contentKey, urls.filter((u) => u !== url).join("\n"));
      if (r.ok) await removeMedia(pathFromUrl(url));
      else setError(r.message ?? "Échec.");
    });
  }

  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= urls.length) return;
    const copy = [...urls];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    start(async () => void (await setContentValue(contentKey, copy.join("\n"))));
  }

  return (
    <div className="rounded-3xl bg-ink-2 p-5 ring-1 ring-ink-3">
      <p className="font-semibold">{label}</p>
      {hint ? <p className="mt-1 text-sm text-cream-dim">{hint}</p> : null}

      {urls.length ? (
        <ul className={multiple ? "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" : "mt-4"}>
          {urls.map((url, i) => (
            <li key={url} className="flex flex-col gap-2">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-ink-3">
                {kind === "video" ? (
                  <video src={url} muted playsInline controls className="h-full w-full object-cover" />
                ) : (
                  <Image src={url} alt="" fill sizes="20rem" className="object-cover" />
                )}
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                {multiple ? (
                  <>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || pending} className="rounded-lg px-2 ring-1 ring-ink-3 disabled:opacity-30" aria-label="Avant">
                      ←
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === urls.length - 1 || pending} className="rounded-lg px-2 ring-1 ring-ink-3 disabled:opacity-30" aria-label="Après">
                      →
                    </button>
                  </>
                ) : null}
                <button type="button" onClick={() => remove(url)} disabled={pending} className="font-semibold text-orange-hot underline underline-offset-4">
                  Retirer
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-cream-dim">Aucun fichier envoyé : le site utilise le fichier par défaut (public/media) ou un visuel de remplacement.</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => input.current?.click()} disabled={pending || Boolean(progress)}>
          {progress ?? (urls.length && !multiple ? "Remplacer" : multiple ? "Ajouter des photos" : "Envoyer un fichier")}
        </Button>
        <input ref={input} type="file" accept={accept} multiple={multiple} className="sr-only" tabIndex={-1} onChange={(e) => upload(e.target.files)} />
        <span className="text-xs text-cream-dim">{maxMb} Mo max.</span>
      </div>
      {error ? <p className="mt-2 text-sm text-orange-hot">{error}</p> : null}
    </div>
  );
}
