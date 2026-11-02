import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { GuestForm } from "@/components/admin/GuestForm";
import { NewGuest } from "@/components/admin/NewItem";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { Tag } from "@/components/ui/Badge";
import { requireAdmin } from "@/lib/admin/auth";
import { monthYear } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { Guest } from "@/lib/supabase/types";

export const metadata: Metadata = { title: "Invités" };

export default function GuestsAdminPage() {
  return (
    <>
      <AdminHeader title="Invités" intro="Le mur des invités du site. Ajoutez chaque musicien après son concert ; tout reste modifiable." />
      <Suspense fallback={<AdminLoading />}>
        <GuestsList />
      </Suspense>
    </>
  );
}

function GuestItem({ guest }: { guest: Guest }) {
  return (
    <details className="group rounded-3xl bg-ink-2 ring-1 ring-ink-3 open:ring-mustard/60">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-ink-3">
          {guest.photo_url ? <Image src={guest.photo_url} alt="" fill sizes="3.5rem" className="object-cover" /> : null}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{guest.name}</span>
          <span className="block text-sm text-cream-dim">
            {[guest.instrument, guest.venue, guest.played_on ? monthYear(guest.played_on) : null].filter(Boolean).join(", ")}
          </span>
        </span>
        {!guest.published ? <Tag tone="cream">Masqué</Tag> : null}
        <span aria-hidden="true" className="text-cream-dim transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="border-t border-ink-3 p-5">
        <GuestForm guest={guest} />
      </div>
    </details>
  );
}

async function GuestsList() {
  await requireAdmin();
  const db = await createClient();
  const { data, error } = await db
    .from("guests")
    .select("*")
    .order("played_on", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) return <p className="text-orange-hot">Impossible de charger les invités : {error.message}</p>;

  return (
    <div className="flex flex-col gap-6">
      <NewGuest />
      {data.length ? (
        <div className="flex flex-col gap-3">
          {data.map((g) => (
            <GuestItem key={g.id} guest={g} />
          ))}
        </div>
      ) : (
        <p className="text-cream-dim">Personne sur le mur pour l&apos;instant. Ajoutez le premier invité.</p>
      )}
    </div>
  );
}
