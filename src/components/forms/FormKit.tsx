"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { HONEYPOT, type FormState } from "@/lib/forms";

/** Champ piège caché aux humains (et aux lecteurs d'écran). */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Ne pas remplir
        <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

/** Message d'erreur global, annoncé aux lecteurs d'écran et mis en focus. */
export function FormAlert({ state }: { state: FormState }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "error") ref.current?.focus();
  }, [state]);
  if (state.status !== "error" || !state.message) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="rounded-2xl border-2 border-orange bg-orange/10 p-4 text-cream outline-none">
      {state.message}
    </div>
  );
}

export function SubmitButton({ pending, children, pendingLabel }: { pending: boolean; children: ReactNode; pendingLabel: string }) {
  return (
    <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
      {pending ? pendingLabel : children}
    </Button>
  );
}

/** Confirmation qui remplace le formulaire après envoi. */
export function FormSuccess({ title, body, again, onAgain }: { title: string; body: string; again: string; onAgain: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className="rounded-[1.75rem] bg-green p-8 text-cream outline-none md:p-10">
      <svg viewBox="0 0 48 48" className="size-12" aria-hidden="true">
        <circle cx="24" cy="24" r="23" fill="var(--tgl-mustard)" />
        <path d="M14 25l7 7 13-15" fill="none" stroke="var(--tgl-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="font-display-black mt-5 text-3xl md:text-4xl">{title}</p>
      <p className="mt-3 max-w-[36rem] text-lg text-cream/90">{body}</p>
      <button type="button" onClick={onAgain} className="mt-6 font-semibold underline decoration-mustard decoration-2 underline-offset-4">
        {again}
      </button>
    </div>
  );
}
