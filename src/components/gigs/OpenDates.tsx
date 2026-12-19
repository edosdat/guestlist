"use client";

import { useRef, useState } from "react";
import { ApplicationForm, type GigOption } from "@/components/forms/ApplicationForm";
import { Button } from "@/components/ui/Button";
import type { Gig } from "@/lib/supabase/types";
import { GigRow } from "./GigRow";

/** Dates ouvertes + formulaire de candidature, reliés : choisir une date pré-remplit le formulaire. */
export function OpenDates({ gigs, options }: { gigs: Gig[]; options: GigOption[] }) {
  const [gigId, setGigId] = useState("");
  const [round, setRound] = useState(0);
  const formRef = useRef<HTMLElement>(null);

  function choose(id: string) {
    setGigId(id);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // Le focus va au premier champ à remplir après le choix de la date
    window.setTimeout(() => formRef.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true }), 450);
  }

  return (
    <>
      <h2 className="sr-only">Dates qui cherchent des invités</h2>
      {gigs.length ? (
        <div className="border-b border-ink-3">
          {gigs.map((g, i) => (
            <GigRow
              key={g.id}
              gig={g}
              highlight={i === 0}
              showSeeking={false}
              action={
                <Button variant={gigId === g.id ? "primary" : "secondary"} onClick={() => choose(g.id)} aria-pressed={gigId === g.id}>
                  {gigId === g.id ? "Date choisie" : "Me proposer"}
                </Button>
              }
            />
          ))}
        </div>
      ) : (
        <p className="rounded-3xl bg-ink-2 p-8 text-lg">
          Aucune date ouverte pour le moment. Envoyez quand même votre candidature : on vous écrit dès qu&apos;une place se libère.
        </p>
      )}

      <section ref={formRef} id="candidature" aria-labelledby="candidature-titre" className="mt-20 scroll-mt-28 md:mt-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div>
            <h2 id="candidature-titre" className="font-display-black text-title">
              Candidature
            </h2>
            <p className="mt-5 max-w-[26rem] text-lg text-cream-dim">
              Quelques lignes et un lien vidéo suffisent. On répond à tout le monde.
            </p>
          </div>
          <ApplicationForm
            key={round}
            gigs={options}
            gigId={gigId}
            onGigChange={setGigId}
            onDone={() => {
              setGigId("");
              setRound((r) => r + 1);
            }}
          />
        </div>
      </section>
    </>
  );
}
