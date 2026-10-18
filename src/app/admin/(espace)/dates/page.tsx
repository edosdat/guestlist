import type { Metadata } from "next";
import { Suspense } from "react";
import { GigForm } from "@/components/admin/GigForm";
import { NewGig } from "@/components/admin/NewItem";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { Tag } from "@/components/ui/Badge";
import { requireAdmin } from "@/lib/admin/auth";
import { upcomingCutoffMs } from "@/lib/admin/utils";
import { gigDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { Gig } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Dates" };

export default function DatesAdminPage() {
  return (
    <>
      <AdminHeader title="Dates" intro="Les concerts de l'agenda. Cochez « On cherche des invités » pour les afficher dans les dates ouvertes." />
      <Suspense fallback={<AdminLoading />}>
        <DatesList />
      </Suspense>
    </>
  );
}

function GigItem({ gig }: { gig: Gig }) {
  const d = gigDate(gig.date);
  return (
    <details className="group rounded-3xl bg-ink-2 ring-1 ring-ink-3 open:ring-mustard/60">
      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-5 sm:flex sm:flex-wrap [&::-webkit-details-marker]:hidden">
        <span className="tech text-mustard sm:w-28">
          {d.day} {d.month} {d.year}
        </span>
        <span aria-hidden="true" className="text-cream-dim transition-transform group-open:rotate-180 sm:order-last">
          ▾
        </span>
        <span className="col-span-2 min-w-0 sm:flex-1">
          <span className="font-semibold">{gig.venue}</span>
          {gig.city ? <span className="text-cream-dim">, {gig.city}</span> : null}
        </span>
        {gig.seeking_guests || gig.is_solidarity || !gig.published ? (
          <span className="col-span-2 flex flex-wrap gap-2">
            {gig.seeking_guests ? <Tag tone="mustard">Cherche des invités</Tag> : null}
            {gig.is_solidarity ? <Tag tone="green">Solidaire</Tag> : null}
            {!gig.published ? <Tag tone="cream">Masquée</Tag> : null}
          </span>
        ) : null}
      </summary>
      <div className="border-t border-ink-3 p-5">
        <GigForm gig={gig} />
      </div>
    </details>
  );
}

async function DatesList() {
  await requireAdmin();
  const db = await createClient();
  const { data, error } = await db.from("gigs").select("*").order("date");
  if (error) return <p className="text-orange-hot">Impossible de charger les dates : {error.message}</p>;
  const cutoff = upcomingCutoffMs();
  const upcoming = (data ?? []).filter((g) => new Date(g.date).getTime() >= cutoff);
  const past = (data ?? []).filter((g) => new Date(g.date).getTime() < cutoff).reverse();

  return (
    <div className="flex flex-col gap-10">
      <NewGig />
      <section>
        <h2 className="mb-4 font-display-black text-2xl">À venir</h2>
        {upcoming.length ? (
          <div className="flex flex-col gap-3">
            {upcoming.map((g) => (
              <GigItem key={g.id} gig={g} />
            ))}
          </div>
        ) : (
          <p className="text-cream-dim">Aucune date à venir.</p>
        )}
      </section>
      {past.length ? (
        <section>
          <h2 className="mb-4 font-display-black text-2xl">Passées</h2>
          <div className="flex flex-col gap-3 opacity-80">
            {past.map((g) => (
              <GigItem key={g.id} gig={g} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
