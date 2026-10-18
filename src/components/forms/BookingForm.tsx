"use client";

import { useActionState, useState } from "react";
import { submitBooking } from "@/app/(site)/actions";
import { Input, Textarea } from "@/components/ui/Field";
import { initialFormState } from "@/lib/forms";
import { FormAlert, FormSuccess, Honeypot, SubmitButton } from "./FormKit";

function Form({ onDone }: { onDone: () => void }) {
  const [state, action, pending] = useActionState(submitBooking, initialFormState);
  const v = state.values ?? {};
  const e = state.errors ?? {};

  if (state.status === "success") {
    return (
      <FormSuccess
        title="Demande envoyée"
        body="On l'a bien reçue. On revient vers vous par email pour parler de la date, du lieu et des conditions, avant que votre café refroidisse. Un café qui refroidit lentement, soyons honnêtes."
        again="Envoyer une autre demande"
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
      <Input label="Votre nom" name="name" required autoComplete="name" defaultValue={v.name} error={e.name} />
      <Input label="Structure ou salle" name="organization" autoComplete="organization" defaultValue={v.organization} error={e.organization} />
      <Input label="Ville" name="city" autoComplete="address-level2" defaultValue={v.city} error={e.city} />
      <Input label="Date souhaitée" name="wished_date" type="date" defaultValue={v.wished_date} error={e.wished_date} hint="Même approximative." />
      <Input label="Email" name="email" type="email" required autoComplete="email" defaultValue={v.email} error={e.email} />
      <Input label="Téléphone" name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} error={e.phone} hint="Facultatif." />
      <Textarea
        label="Message"
        name="message"
        className="md:col-span-2"
        defaultValue={v.message}
        error={e.message}
        hint="Type de soirée, jauge, horaires, budget : tout ce qui nous aide à vous répondre vite."
      />
      <div className="md:col-span-2">
        <SubmitButton pending={pending} pendingLabel="Envoi…">
          Envoyer la demande
        </SubmitButton>
        <p className="mt-3 text-sm text-cream-dim">Réponse rédigée par un humain, sans répondeur ni saxophone automatique.</p>
      </div>
    </form>
  );
}

export function BookingForm() {
  const [round, setRound] = useState(0);
  return <Form key={round} onDone={() => setRound((r) => r + 1)} />;
}
