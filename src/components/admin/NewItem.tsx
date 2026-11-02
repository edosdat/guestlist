"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { GigForm } from "./GigForm";
import { GuestForm } from "./GuestForm";
import { MemberForm } from "./MemberForm";

/** Bouton « Ajouter » qui déplie un formulaire, et le replie après enregistrement. */
export function NewItem({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);
  if (!open) return <Button onClick={() => setOpen(true)}>{label}</Button>;
  return (
    <div className="w-full rounded-3xl bg-ink-2 p-5 ring-1 ring-mustard/60 md:p-7">
      <div className="mb-5 flex items-center justify-between">
        <p className="font-display-black text-2xl">{label}</p>
        <button type="button" onClick={() => setOpen(false)} className="text-sm font-semibold text-cream-dim hover:text-cream">
          Annuler
        </button>
      </div>
      <div key={round}>
        {children(() => {
          setOpen(false);
          setRound((r) => r + 1);
        })}
      </div>
    </div>
  );
}

// Variantes prêtes à l'emploi (les pages serveur ne peuvent pas passer de fonction)

export function NewGig() {
  return <NewItem label="Ajouter une date">{(close) => <GigForm onSaved={close} />}</NewItem>;
}

export function NewMember() {
  return <NewItem label="Ajouter un membre">{(close) => <MemberForm onSaved={close} />}</NewItem>;
}

export function NewGuest() {
  return <NewItem label="Ajouter un invité">{(close) => <GuestForm onSaved={close} />}</NewItem>;
}
