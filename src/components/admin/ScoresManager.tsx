"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { addScore, deleteScore } from "@/lib/admin/actions";
import { TRANSPOSITIONS } from "@/lib/music";
import { storagePath } from "@/lib/admin/utils";
import { createClient } from "@/lib/supabase/client";
import type { Score, Transposition } from "@/lib/supabase/types";
import { ConfirmButton } from "./ui";

const MAX = 20 * 1024 * 1024;

type Pending = { id: string; file: File; transposition: Transposition | ""; label: string; state: "waiting" | "sending" | "error"; error?: string };

/** Devine la transposition d'après le nom du fichier (« ...-sib.pdf », « basse », « Eb »…). */
function guess(name: string): Transposition | "" {
  const n = name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if (/(^|[^a-z])(sib|si-b|bb|b-flat|bflat|tenor|tenor|trompette|clarinette)([^a-z]|$)/.test(n)) return "Bb";
  if (/(^|[^a-z])(mib|mi-b|eb|e-flat|eflat|alto|baryton)([^a-z]|$)/.test(n)) return "Eb";
  if (/(^|[^a-z])(fa|cle-de-fa|clef|f-clef|bass|basse|trombone|tuba)([^a-z]|$)/.test(n)) return "F_clef";
  if (/(^|[^a-z])(ut|concert|en-c|piano|guitare|voix|flute)([^a-z]|$)/.test(n) || /[-_ ]c\.pdf$/.test(n)) return "C";
  return "";
}

export function ScoresManager({ songId, slug, scores }: { songId: string; slug: string; scores: Array<Score & { url: string }> }) {
  const [pending, setPending] = useState<Pending[]>([]);
  const [drag, setDrag] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function addFiles(list: FileList | null) {
    if (!list) return;
    const next: Pending[] = [];
    const refused: string[] = [];
    for (const picked of Array.from(list)) {
      if (picked.type !== "application/pdf" && !picked.name.toLowerCase().endsWith(".pdf")) {
        refused.push(`${picked.name} n'est pas un PDF`);
        continue;
      }
      if (picked.size > MAX) {
        refused.push(`${picked.name} dépasse 20 Mo`);
        continue;
      }
      // Copie en mémoire tout de suite : sur Android, le fichier choisi (Drive, Téléchargements…)
      // peut devenir illisible avant l'envoi, et le navigateur échoue alors sur « Failed to fetch ».
      let file: File;
      try {
        file = new File([await picked.arrayBuffer()], picked.name, { type: "application/pdf" });
      } catch {
        refused.push(`${picked.name} n'a pas pu être lu`);
        continue;
      }
      const t = guess(file.name);
      next.push({ id: `${file.name}-${file.size}-${Math.random()}`, file, transposition: t, label: t ? TRANSPOSITIONS[t].long : "", state: "waiting" });
    }
    setPending((p) => [...p, ...next]);
    setMessage(refused.length ? `Ignorés : ${refused.join(", ")}.` : null);
  }

  function patch(id: string, p: Partial<Pending>) {
    setPending((list) => list.map((x) => (x.id === id ? { ...x, ...p } : x)));
  }

  async function sendAll() {
    const supabase = createClient();
    for (const item of pending) {
      if (item.state === "sending") continue;
      if (!item.transposition) {
        patch(item.id, { state: "error", error: "Choisissez la transposition." });
        continue;
      }
      patch(item.id, { state: "sending", error: undefined });
      const path = storagePath(slug, `${TRANSPOSITIONS[item.transposition].file}.pdf`);
      const send = () => supabase.storage.from("scores").upload(path, item.file, { contentType: "application/pdf", upsert: false });
      let { error } = await send();
      // Coupure réseau (mobile) : une seconde tentative
      if (error && /fetch|network/i.test(error.message)) ({ error } = await send());
      if (error) {
        const network = /fetch|network/i.test(error.message);
        patch(item.id, {
          state: "error",
          error: network ? "Envoi coupé par le réseau. Vérifiez la connexion et réessayez." : `Envoi impossible : ${error.message}`,
        });
        continue;
      }
      const r = await addScore(songId, item.transposition, item.label || TRANSPOSITIONS[item.transposition].long, path);
      if (!r.ok) patch(item.id, { state: "error", error: r.message });
      else {
        setPending((list) => list.filter((x) => x.id !== item.id));
        setMessage("Partition ajoutée.");
      }
    }
  }

  const sorted = [...scores].sort((a, b) => (TRANSPOSITIONS[a.transposition]?.order ?? 9) - (TRANSPOSITIONS[b.transposition]?.order ?? 9));

  return (
    <div className="flex flex-col gap-6">
      {sorted.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {sorted.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-2xl bg-ink-2 p-4 ring-1 ring-ink-3">
              <div className="min-w-0">
                <p className="font-display-black text-2xl">{TRANSPOSITIONS[s.transposition]?.short ?? s.transposition}</p>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-cream-dim underline underline-offset-4">
                  {s.instrument_label}
                </a>
              </div>
              <ConfirmButton confirm="Supprimer cette partition ?" onConfirm={() => deleteScore(s.id)}>
                Supprimer
              </ConfirmButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-cream-dim">Aucune partition pour l&apos;instant.</p>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition-colors",
          drag ? "border-mustard bg-mustard/10" : "border-ink-3",
        )}
      >
        <p className="font-semibold">Glissez vos PDF ici</p>
        <p className="text-sm text-cream-dim">ou</p>
        <Button variant="secondary" onClick={() => inputRef.current?.click()}>
          Choisir des fichiers
        </Button>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" multiple className="sr-only" onChange={(e) => addFiles(e.target.files)} tabIndex={-1} />
        <p className="text-xs text-cream-dim">PDF, 20 Mo max. Un nom comme « theme-sib.pdf » choisit la transposition tout seul.</p>
      </div>
      {message ? (
        <p role="status" className={cn("text-sm font-semibold", message === "Partition ajoutée." ? "text-mustard" : "text-orange-hot")}>
          {message}
        </p>
      ) : null}

      {pending.length ? (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-2">
            {pending.map((p) => (
              <li key={p.id} className={cn("grid gap-3 rounded-2xl bg-ink-2 p-4 ring-1 sm:grid-cols-[1fr_11rem_1fr_auto] sm:items-center", p.state === "error" ? "ring-orange" : "ring-ink-3")}>
                <span className="truncate text-sm font-semibold">{p.file.name}</span>
                <select
                  aria-label={`Transposition de ${p.file.name}`}
                  value={p.transposition}
                  onChange={(e) => {
                    const t = e.target.value as Transposition | "";
                    patch(p.id, { transposition: t, label: t ? TRANSPOSITIONS[t].long : p.label, state: "waiting", error: undefined });
                  }}
                  className="rounded-xl border-2 border-ink-3 bg-ink px-3 py-2 focus:border-mustard focus:outline-none"
                >
                  <option value="">Transposition…</option>
                  {(Object.keys(TRANSPOSITIONS) as Transposition[]).map((t) => (
                    <option key={t} value={t}>
                      {TRANSPOSITIONS[t].short}
                    </option>
                  ))}
                </select>
                <input
                  aria-label={`Libellé de ${p.file.name}`}
                  value={p.label}
                  placeholder="Libellé (ex. Trompette)"
                  onChange={(e) => patch(p.id, { label: e.target.value })}
                  className="rounded-xl border-2 border-ink-3 bg-ink px-3 py-2 focus:border-mustard focus:outline-none"
                />
                <span className="flex items-center gap-3 text-sm">
                  {p.state === "sending" ? <span className="text-mustard">Envoi…</span> : null}
                  {p.error ? <span className="text-orange-hot">{p.error}</span> : null}
                  <button type="button" onClick={() => setPending((l) => l.filter((x) => x.id !== p.id))} className="text-cream-dim hover:text-cream" aria-label={`Retirer ${p.file.name}`}>
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <div>
            <Button onClick={sendAll} disabled={pending.some((p) => p.state === "sending")}>
              Envoyer {pending.length > 1 ? `les ${pending.length} partitions` : "la partition"}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
