"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { sendLogin, verifyCode, type LoginState } from "@/lib/admin/session-actions";

const NOTICES: Record<string, string> = {
  refuse: "Cette adresse n'a pas accès à l'admin. Demandez à un membre du groupe de vous ajouter.",
  "autre-navigateur":
    "Le lien doit s'ouvrir dans le navigateur où vous l'avez demandé. Utilisez plutôt le code à 6 chiffres de l'email.",
  invalide: "Ce lien a expiré ou a déjà servi. Redemandez un email.",
};

export function LoginForm() {
  const params = useSearchParams();
  const notice = NOTICES[params.get("acces") ?? ""] ?? NOTICES[params.get("lien") ?? ""];
  const [state, sendAction, sending] = useActionState(sendLogin, { step: "email" } as LoginState);
  const [codeState, codeAction, checking] = useActionState(verifyCode, {});

  return (
    <div className="flex flex-col gap-6">
      {notice ? (
        <p role="alert" className="rounded-2xl border-2 border-orange bg-orange/10 p-4">
          {notice}
        </p>
      ) : null}

      {state.step === "email" ? (
        <form action={sendAction} noValidate className="flex flex-col gap-5">
          <Input
            label="Votre email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            defaultValue={state.email}
            error={state.error}
            hint="On vous envoie un lien et un code de connexion. Pas de mot de passe."
          />
          <Button type="submit" size="lg" disabled={sending}>
            {sending ? "Envoi…" : "Recevoir le lien"}
          </Button>
        </form>
      ) : (
        <div className="flex flex-col gap-6">
          <div role="status" className="rounded-2xl bg-green p-5 text-cream">
            <p className="font-semibold">Email envoyé à {state.email}.</p>
            <p className="mt-1 text-cream/90">Touchez le lien qu&apos;il contient, ou tapez le code ci-dessous.</p>
          </div>
          <form action={codeAction} noValidate className="flex flex-col gap-5">
            <input type="hidden" name="email" value={state.email} />
            <Input
              label="Code reçu par email"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={10}
              className="[&_input]:tech [&_input]:text-2xl [&_input]:tracking-[0.3em]"
              error={codeState.error}
            />
            <Button type="submit" size="lg" disabled={checking}>
              {checking ? "Vérification…" : "Me connecter"}
            </Button>
          </form>
          <form action={sendAction}>
            <input type="hidden" name="email" value={state.email} />
            <button type="submit" className="text-sm font-semibold underline decoration-mustard underline-offset-4" disabled={sending}>
              Renvoyer un email
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
