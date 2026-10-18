"use client";

import { useState, useTransition } from "react";
import { cn } from "@/components/ui/cn";
import { deleteInboxItem, setStatus } from "@/lib/admin/actions";
import { ConfirmButton, StatusPill } from "./ui";

export type InboxItem = {
  id: string;
  status: string;
  created: string; // date d'envoi lisible
  title: string; // nom
  subtitle: string; // instrument / structure, ville
  email: string;
  phone?: string | null;
  link?: string | null;
  linkLabel?: string;
  details: Array<{ label: string; value: string }>;
  message?: string | null;
  replySubject: string;
};

type Filter = "nouveau" | "traité" | "tous";

export function Inbox({ table, items, empty }: { table: "guest_applications" | "booking_requests"; items: InboxItem[]; empty: string }) {
  const [filter, setFilter] = useState<Filter>(items.some((i) => i.status === "nouveau") ? "nouveau" : "tous");
  const [pending, start] = useTransition();
  const visible = items.filter((i) => filter === "tous" || i.status === filter);
  const counts = { nouveau: items.filter((i) => i.status === "nouveau").length, traité: items.filter((i) => i.status === "traité").length, tous: items.length };

  return (
    <div>
      <div role="group" aria-label="Filtrer" className="mb-6 flex flex-wrap gap-2">
        {(["nouveau", "traité", "tous"] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "min-h-10 rounded-full px-4 text-sm font-semibold ring-1 ring-inset",
              filter === f ? "bg-cream text-ink ring-cream" : "text-cream ring-ink-3 hover:ring-cream-dim",
            )}
          >
            {f === "nouveau" ? "Nouveaux" : f === "traité" ? "Traités" : "Tous"} ({counts[f]})
          </button>
        ))}
      </div>

      {visible.length ? (
        <ul className="flex flex-col gap-4">
          {visible.map((item) => (
            <li key={item.id} className={cn("rounded-3xl p-5 ring-1 md:p-6", item.status === "nouveau" ? "bg-ink-2 ring-orange/60" : "bg-ink-2/60 ring-ink-3")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display-black text-2xl">{item.title}</p>
                  <p className="text-cream-dim">{item.subtitle}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-cream-dim">{item.created}</span>
                  <StatusPill status={item.status} />
                </div>
              </div>

              <dl className="mt-4 grid gap-x-6 gap-y-2 text-[0.9375rem] sm:grid-cols-2">
                <div>
                  <dt className="sr-only">Email</dt>
                  <dd>
                    <a href={`mailto:${item.email}`} className="break-all underline decoration-mustard underline-offset-4">
                      {item.email}
                    </a>
                  </dd>
                </div>
                {item.phone ? (
                  <div>
                    <dt className="sr-only">Téléphone</dt>
                    <dd>
                      <a href={`tel:${item.phone}`} className="underline decoration-mustard underline-offset-4">
                        {item.phone}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {item.details.map((d) => (
                  <div key={d.label}>
                    <dt className="inline text-cream-dim">{d.label} : </dt>
                    <dd className="inline">{d.value}</dd>
                  </div>
                ))}
                {item.link ? (
                  <div className="sm:col-span-2">
                    <dt className="sr-only">Lien</dt>
                    <dd>
                      <a href={item.link} target="_blank" rel="noopener noreferrer" className="break-all font-semibold text-mustard underline underline-offset-4">
                        {item.linkLabel ?? item.link}
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
              {item.message ? <p className="mt-4 rounded-2xl bg-ink p-4 whitespace-pre-line">{item.message}</p> : null}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${item.email}?subject=${encodeURIComponent(item.replySubject)}`}
                  className="inline-flex min-h-10 items-center rounded-full bg-orange px-4 text-sm font-semibold text-ink hover:bg-orange-hot"
                >
                  Répondre
                </a>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => start(async () => void (await setStatus(table, item.id, item.status === "nouveau" ? "traité" : "nouveau")))}
                  className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold ring-1 ring-inset ring-cream hover:bg-cream hover:text-ink disabled:opacity-50"
                >
                  {item.status === "nouveau" ? "Marquer comme traité" : "Remettre en nouveau"}
                </button>
                <ConfirmButton confirm={`Supprimer définitivement « ${item.title} » ?`} onConfirm={() => deleteInboxItem(table, item.id)}>
                  Supprimer
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-3xl bg-ink-2 p-6 text-cream-dim">{filter === "tous" ? empty : "Rien dans cette liste."}</p>
      )}
    </div>
  );
}
