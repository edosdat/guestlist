"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { cn } from "@/components/ui/cn";

export type ActionResult = { ok: boolean; message?: string; errors?: Record<string, string> };

/** Titre de page d'admin + action principale. */
export function AdminHeader({ title, intro, children }: { title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display-black text-4xl md:text-5xl">{title}</h1>
        {intro ? <p className="mt-2 max-w-[40rem] text-cream-dim">{intro}</p> : null}
      </div>
      {children}
    </header>
  );
}

/** Interrupteur accessible (case à cocher stylée). */
export function Toggle({
  name,
  label,
  defaultChecked,
  hint,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-ink-3 transition-colors peer-checked:bg-mustard peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-mustard after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-cream after:transition-transform peer-checked:after:translate-x-5 peer-checked:after:bg-ink"
      />
      <span>
        <span className="font-semibold">{label}</span>
        {hint ? <span className="block text-sm text-cream-dim">{hint}</span> : null}
      </span>
    </label>
  );
}

/** Message de résultat d'une action, qui s'efface tout seul quand c'est un succès. */
export function ResultMessage({ result }: { result: ActionResult | null }) {
  const [visible, setVisible] = useState(true);
  const ref = useRef(result);
  useEffect(() => {
    if (ref.current !== result) {
      ref.current = result;
      setVisible(true);
    }
    if (result?.ok) {
      const t = setTimeout(() => setVisible(false), 3500);
      return () => clearTimeout(t);
    }
  }, [result]);
  if (!result?.message || !visible) return <p role="status" className="sr-only" />;
  return (
    <p role="status" className={cn("text-sm font-semibold", result.ok ? "text-mustard" : "text-orange-hot")}>
      {result.message}
    </p>
  );
}

/** Bouton qui demande confirmation puis lance une action (suppression…). */
export function ConfirmButton({
  confirm: question,
  onConfirm,
  children,
  className,
}: {
  confirm: string;
  onConfirm: () => Promise<ActionResult | void>;
  children: ReactNode;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(question)) return;
          start(async () => {
            const r = await onConfirm();
            setError(r && !r.ok ? (r.message ?? "Échec.") : null);
          });
        }}
        className={cn(
          "min-h-10 rounded-full px-4 text-sm font-semibold text-orange-hot ring-1 ring-inset ring-orange/50 transition-colors hover:bg-orange hover:text-ink disabled:opacity-50",
          className,
        )}
      >
        {pending ? "…" : children}
      </button>
      {error ? <span className="mt-1 text-xs text-orange-hot">{error}</span> : null}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold",
        status === "nouveau" ? "bg-orange text-ink" : "bg-ink-3 text-cream-dim",
      )}
    >
      {status === "nouveau" ? "Nouveau" : "Traité"}
    </span>
  );
}

export function AdminLoading() {
  return (
    <div className="flex items-center gap-3 py-10 text-cream-dim" role="status">
      <span className="size-5 animate-spin rounded-full border-2 border-mustard border-t-transparent" />
      Chargement…
    </div>
  );
}
