"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { deleteMember, moveMember, saveMember } from "@/lib/admin/actions";
import { storagePath } from "@/lib/admin/utils";
import { createClient } from "@/lib/supabase/client";
import type { Member } from "@/lib/supabase/types";
import { ConfirmButton, ResultMessage } from "./ui";

export function MemberForm({ member, first, last, onSaved }: { member?: Member; first?: boolean; last?: boolean; onSaved?: () => void }) {
  const [result, action, pending] = useActionState(async (prev: Awaited<ReturnType<typeof saveMember>> | null, fd: FormData) => {
    const r = await saveMember(prev, fd);
    if (r.ok && !member) onSaved?.();
    return r;
  }, null);
  const [photo, setPhoto] = useState(member?.photo_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const e = result?.errors ?? {};

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return setPhotoError("Photo trop lourde (10 Mo max).");
    setUploading(true);
    setPhotoError(null);
    const supabase = createClient();
    const path = storagePath("membres", file.name);
    const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) return setPhotoError(`Envoi impossible : ${error.message}`);
    setPhoto(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
  }

  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-[9rem_1fr]">
      {member ? <input type="hidden" name="id" value={member.id} /> : null}
      <input type="hidden" name="photo_url" value={photo} />
      <div className="flex flex-col gap-2">
        <div className="relative aspect-[4/5] w-36 overflow-hidden rounded-2xl bg-ink-3">
          {photo ? <Image src={photo} alt="" fill sizes="9rem" className="object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-sm text-cream-dim">Pas de photo</span>}
        </div>
        <button type="button" onClick={() => fileRef.current?.click()} className="text-left text-sm font-semibold underline decoration-mustard underline-offset-4" disabled={uploading}>
          {uploading ? "Envoi…" : photo ? "Changer la photo" : "Ajouter une photo"}
        </button>
        {photo ? (
          <button type="button" onClick={() => setPhoto("")} className="text-left text-sm text-cream-dim underline underline-offset-4">
            Retirer
          </button>
        ) : null}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} onChange={(ev) => upload(ev.target.files?.[0])} />
        {photoError ? <p className="text-xs text-orange-hot">{photoError}</p> : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nom" name="name" required defaultValue={member?.name} error={e.name} />
        <Input label="Instrument" name="instrument" required defaultValue={member?.instrument} error={e.instrument} />
        <Textarea label="Une phrase" name="bio" rows={2} defaultValue={member?.bio ?? ""} className="sm:col-span-2" />
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" disabled={pending || uploading}>
            {pending ? "Enregistrement…" : member ? "Enregistrer" : "Ajouter le membre"}
          </Button>
          {member ? (
            <>
              <button type="button" onClick={() => moveMember(member.id, -1)} disabled={first} className="min-h-10 rounded-full px-3 text-sm ring-1 ring-ink-3 disabled:opacity-30">
                Monter
              </button>
              <button type="button" onClick={() => moveMember(member.id, 1)} disabled={last} className="min-h-10 rounded-full px-3 text-sm ring-1 ring-ink-3 disabled:opacity-30">
                Descendre
              </button>
              <ConfirmButton confirm={`Retirer ${member.name} du groupe ?`} onConfirm={() => deleteMember(member.id)}>
                Supprimer
              </ConfirmButton>
            </>
          ) : null}
          <ResultMessage result={result} />
        </div>
      </div>
    </form>
  );
}
