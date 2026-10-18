"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { deleteGig, saveGig } from "@/lib/admin/actions";
import type { Gig } from "@/lib/supabase/types";
import { isoToParisLocal } from "@/lib/admin/utils";
import { ConfirmButton, ResultMessage, Toggle } from "./ui";

export function GigForm({ gig, onSaved }: { gig?: Gig; onSaved?: () => void }) {
  const [result, action, pending] = useActionState(async (prev: Awaited<ReturnType<typeof saveGig>> | null, fd: FormData) => {
    const r = await saveGig(prev, fd);
    if (r.ok && !gig) onSaved?.();
    return r;
  }, null);
  const local = gig ? isoToParisLocal(gig.date) : null;
  const e = result?.errors ?? {};

  return (
    <form action={action} noValidate className="grid gap-5 sm:grid-cols-2">
      {gig ? <input type="hidden" name="id" value={gig.id} /> : null}
      <Input label="Lieu" name="venue" required defaultValue={gig?.venue} error={e.venue} />
      <Input label="Ville" name="city" defaultValue={gig?.city ?? "Toulouse"} />
      <Input label="Date" name="day" type="date" required defaultValue={local?.day} error={e.day} />
      <Input label="Heure" name="time" type="time" defaultValue={local?.time ?? "20:30"} hint="Heure de Paris." />
      <Textarea label="Description" name="description" rows={3} className="sm:col-span-2" defaultValue={gig?.description ?? ""} />
      <div className="flex flex-col gap-4 sm:col-span-2">
        <Toggle name="seeking_guests" label="On cherche des invités" hint="La date apparaît dans les dates ouvertes." defaultChecked={gig?.seeking_guests ?? false} />
        <Toggle name="is_solidarity" label="Date solidaire" hint="Le cachet est reversé aux invités." defaultChecked={gig?.is_solidarity ?? false} />
        <Toggle name="published" label="Visible sur le site" defaultChecked={gig?.published ?? true} />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : gig ? "Enregistrer" : "Ajouter la date"}
        </Button>
        {gig ? (
          <ConfirmButton confirm={`Supprimer la date « ${gig.venue} » ?`} onConfirm={() => deleteGig(gig.id)}>
            Supprimer
          </ConfirmButton>
        ) : null}
        <ResultMessage result={result} />
      </div>
    </form>
  );
}
