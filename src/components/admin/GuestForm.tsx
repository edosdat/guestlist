"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { deleteGuest, saveGuest } from "@/lib/admin/actions";
import { storagePath } from "@/lib/admin/utils";
import { createClient } from "@/lib/supabase/client";
import type { Guest } from "@/lib/supabase/types";
import { ConfirmButton, ResultMessage, Toggle } from "./ui";

export function GuestForm({ guest, onSaved }: { guest?: Guest; onSaved?: () => void }) {
  const [result, action, pending] = useActionState(async (prev: Awaited<ReturnType<typeof saveGuest>> | null, fd: FormData) => {
    const r = await saveGuest(prev, fd);
    if (r.ok && !guest) onSaved?.();
    return r;
  }, null);
  const [photo, setPhoto] = useState(guest?.photo_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const e = result?.errors ?? {};
  // Après une erreur, on remet ce qui avait été saisi (React vide le formulaire à chaque envoi)
  const v = (key: keyof Guest, fallback = "") => (result?.ok === false && result.values ? (result.values[key] ?? "") : String(guest?.[key] ?? fallback));

  async function upload(picked: File | undefined) {
    if (!picked) return;
    if (picked.size > 10 * 1024 * 1024) return setPhotoError("Photo trop lourde (10 Mo max).");
    setUploading(true);
    setPhotoError(null);
    // Copie en mémoire avant l'envoi (fichiers Android parfois illisibles après coup)
    const file = new File([await picked.arrayBuffer()], picked.name, { type: picked.type });
    const supabase = createClient();
    const path = storagePath("invites", file.name);
    const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setPhotoError(`Envoi impossible : ${error.message}`);
    setPhoto(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
  }

  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-[10rem_1fr]">
      {guest ? <input type="hidden" name="id" value={guest.id} /> : null}
      <input type="hidden" name="photo_url" value={photo} />
      <div className="flex flex-col gap-2">
        <div className="relative aspect-square w-40 overflow-hidden rounded-xl bg-ink-3">
          {photo ? <Image src={photo} alt="" fill sizes="10rem" className="object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-sm text-cream-dim">Pas de photo</span>}
        </div>
        <button type="button" onClick={() => fileRef.current?.click()} className="text-left text-sm font-semibold underline decoration-mustard underline-offset-4" disabled={uploading}>
          {uploading ? "Envoi…" : photo ? "Changer la photo" : "Ajouter une photo"}
        </button>
        {photo ? (
          <button type="button" onClick={() => setPhoto("")} className="text-left text-sm text-cream-dim underline underline-offset-4">
            Retirer la photo
          </button>
        ) : null}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} onChange={(ev) => upload(ev.target.files?.[0])} />
        {photoError ? <p className="text-xs text-orange-hot">{photoError}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nom" name="name" required defaultValue={v("name")} error={e.name} />
        <Input label="Instrument" name="instrument" required defaultValue={v("instrument")} error={e.instrument} placeholder="Saxophone, clavier, voix…" />
        <Input label="Date du concert" name="played_on" type="date" defaultValue={v("played_on")} error={e.played_on} hint="Facultatif. Le mur est trié du plus récent au plus ancien." />
        <Input label="Lieu" name="venue" defaultValue={v("venue")} placeholder="Le Bijou, Toulouse" hint="Facultatif." />
        <Textarea label="Un mot de l'invité" name="note" rows={2} maxLength={280} defaultValue={v("note")} error={e.note} hint="Facultatif, affiché entre guillemets." className="sm:col-span-2" />
        <Input label="Lien (Instagram, site…)" name="link" type="url" inputMode="url" defaultValue={v("link")} error={e.link} placeholder="https://" className="sm:col-span-2" />
        <div className="sm:col-span-2">
          <Toggle name="published" label="Afficher sur le mur" hint="Décochez pour le masquer sans le supprimer." defaultChecked={result?.ok === false && result.values ? result.values.published === "on" : (guest?.published ?? true)} />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" disabled={pending || uploading}>
            {pending ? "Enregistrement…" : guest ? "Enregistrer" : "Ajouter au mur"}
          </Button>
          {guest ? (
            <ConfirmButton confirm={`Retirer ${guest.name} du mur ?`} onConfirm={() => deleteGuest(guest.id)}>
              Supprimer
            </ConfirmButton>
          ) : null}
          <ResultMessage result={result} />
        </div>
      </div>
    </form>
  );
}
