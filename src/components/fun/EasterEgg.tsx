"use client";

import { useEffect, useRef, useState } from "react";

const SECRET = "invite";
export const KNOCK_EVENT = "tgl:knock";

/**
 * Œuf de Pâques : taper « invité » n'importe où (ou toquer 5 fois sur le grand
 * nom du pied de page) fait apparaître un laissez-passer.
 */
export function EasterEgg() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [number, setNumber] = useState("000");

  useEffect(() => {
    let buffer = "";
    let knocks: number[] = [];
    const open = () => {
      setNumber(String(Math.floor(Math.random() * 900) + 100));
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key.length !== 1) return;
      const k = e.key.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      buffer = (buffer + k).slice(-SECRET.length);
      if (buffer === SECRET) open();
    };
    const onKnock = () => {
      const now = Date.now();
      knocks = [...knocks.filter((k) => now - k < 3000), now];
      if (knocks.length >= 5) {
        knocks = [];
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(KNOCK_EVENT, onKnock);
    console.info("%cPsst. Tapez « invité » n'importe où sur le site.", "font: 600 14px sans-serif; color: #E3A62F");
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(KNOCK_EVENT, onKnock);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="pass-titre"
      onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
      className="m-auto w-[min(92vw,26rem)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-ink/80 backdrop:backdrop-blur-sm open:animate-[pass-in_0.6s_var(--ease-groove)_both]"
    >
      <div className="relative rounded-[1.5rem] bg-mustard p-7 shadow-[0_40px_80px_-20px_rgb(0_0_0/0.9)]">
        {/* Encoches du billet */}
        <span aria-hidden="true" className="absolute top-[62%] -left-3 size-6 rounded-full bg-ink" />
        <span aria-hidden="true" className="absolute top-[62%] -right-3 size-6 rounded-full bg-ink" />
        <p className="tech">Laissez-passer n° {number}</p>
        <h2 id="pass-titre" className="font-display-black mt-2 text-4xl leading-none">
          Vous êtes sur la liste.
        </h2>
        <dl className="mt-6 space-y-2">
          {[
            ["Nom", "Vous"],
            ["Instrument", "le silence entre deux notes"],
            ["Accès", "toutes les loges, sauf celle du batteur"],
            ["Valable", "ce soir et les suivants, dans la limite des chaises disponibles"],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-2">
              <dt className="font-semibold">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 border-t-2 border-dashed border-ink/40 pt-5">
          <p className="font-display-soft text-lg">Présentez ce billet à l&apos;entrée. Personne ne vous le demandera.</p>
          <form method="dialog" className="mt-5">
            <button type="submit" autoFocus className="min-h-11 rounded-full bg-ink px-5 font-semibold text-cream hover:bg-green">
              Ranger le billet
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}

/** Le grand nom du pied de page : toquer dessus 5 fois de suite. */
export function KnockTarget({ children }: { children: React.ReactNode }) {
  return (
    <div onClick={() => window.dispatchEvent(new Event(KNOCK_EVENT))} className="cursor-default select-none">
      {children}
    </div>
  );
}
