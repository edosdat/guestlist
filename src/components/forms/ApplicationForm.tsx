"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitApplication } from "@/app/(site)/actions";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { initialFormState } from "@/lib/forms";
import { FormAlert, FormSuccess, Honeypot, SubmitButton } from "./FormKit";

export type GigOption = { id: string; label: string };

export function ApplicationForm({
  gigs,
  gigId,
  onGigChange,
  onDone,
}: {
  gigs: GigOption[];
  gigId: string;
  onGigChange: (id: string) => void;
  onDone: () => void;
}) {
  const [state, action, pending] = useActionState(submitApplication, initialFormState);
  const v = state.values ?? {};
  const e = state.errors ?? {};
  const selectRef = useRef<HTMLSelectElement>(null);

  // Après chaque envoi, React réinitialise le formulaire : on remet la date choisie à l'écran
  useEffect(() => {
    if (selectRef.current) selectRef.current.value = gigId;
  }, [state, gigId]);

  if (state.status === "success") {
    return (
      <FormSuccess
        title="Candidature envoyée"
        body="Merci ! On regarde votre vidéo en entier, y compris le moment où vous accordez, et on vous répond par email pour caler une répétition."
        again="Proposer une autre date"
        onAgain={onDone}
      />
    );
  }

  return (
    <form action={action} noValidate className="relative grid gap-6 md:grid-cols-2">
      <Honeypot />
      <div className="md:col-span-2">
        <FormAlert state={state} />
      </div>
      {/* La valeur envoyée vient de ce champ caché, que la réinitialisation ne touche pas */}
      <input type="hidden" name="gig_id" value={gigId} />
      <Select
        ref={selectRef}
        label="Date du concert"
        className="md:col-span-2"
        value={gigId}
        onChange={(ev) => onGigChange(ev.target.value)}
      >
        <option value="">Peu importe, je suis disponible sur plusieurs dates</option>
        {gigs.map((g) => (
          <option key={g.id} value={g.id}>
            {g.label}
          </option>
        ))}
      </Select>
      <Input label="Votre nom" name="name" required autoComplete="name" defaultValue={v.name} error={e.name} />
      <Input label="Instrument" name="instrument" required placeholder="Trompette, voix, congas…" defaultValue={v.instrument} error={e.instrument} />
      <Input label="Email" name="email" type="email" required autoComplete="email" defaultValue={v.email} error={e.email} />
      <Input
        label="Lien vers une vidéo"
        name="video_url"
        type="url"
        inputMode="url"
        placeholder="https://"
        defaultValue={v.video_url}
        error={e.video_url}
        hint="YouTube, Instagram, Drive… un extrait où l'on vous entend jouer."
      />
      <Textarea
        label="Message"
        name="message"
        className="md:col-span-2"
        defaultValue={v.message}
        error={e.message}
        hint="Votre parcours en deux phrases, les morceaux du répertoire qui vous tentent."
      />
      <div className="md:col-span-2">
        <SubmitButton pending={pending} pendingLabel="Accordage…">
          Envoyer ma candidature
        </SubmitButton>
      </div>
    </form>
  );
}
