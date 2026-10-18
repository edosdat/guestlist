import Link from "next/link";
import { Suspense } from "react";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { upcomingCutoffMs } from "@/lib/admin/utils";
import { gigDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export default function DashboardPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const admin = await requireAdmin();
  const db = await createClient();
  const [apps, bookings, songs, gigs] = await Promise.all([
    db.from("guest_applications").select("id", { count: "exact", head: true }).eq("status", "nouveau"),
    db.from("booking_requests").select("id", { count: "exact", head: true }).eq("status", "nouveau"),
    db.from("songs").select("id", { count: "exact", head: true }),
    db.from("gigs").select("*").gte("date", new Date(upcomingCutoffMs()).toISOString()).order("date").limit(3),
  ]);

  const tiles = [
    { href: "/admin/candidatures", value: apps.count ?? 0, label: "candidature(s) à traiter", hot: (apps.count ?? 0) > 0 },
    { href: "/admin/booking", value: bookings.count ?? 0, label: "demande(s) de booking à traiter", hot: (bookings.count ?? 0) > 0 },
    { href: "/admin/morceaux", value: songs.count ?? 0, label: "morceau(x) au répertoire", hot: false },
  ];

  return (
    <>
      <AdminHeader title="Tableau de bord" intro={`Connecté avec ${admin.email}.`} />
      <ul className="grid gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className={`flex h-full flex-col gap-1 rounded-3xl p-5 transition-colors ${t.hot ? "bg-orange text-ink hover:bg-orange-hot" : "bg-ink-2 ring-1 ring-ink-3 hover:ring-cream-dim"}`}
            >
              <span className="font-display-black text-5xl">{t.value}</span>
              <span className={t.hot ? "font-semibold" : "text-cream-dim"}>{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-12">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display-black text-2xl">Prochaines dates</h2>
          <Link href="/admin/dates" className="text-sm font-semibold underline decoration-mustard underline-offset-4">
            Gérer les dates
          </Link>
        </div>
        {gigs.data?.length ? (
          <ul className="divide-y divide-ink-3 rounded-3xl bg-ink-2 ring-1 ring-ink-3">
            {gigs.data.map((g) => {
              const d = gigDate(g.date);
              return (
                <li key={g.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-4">
                  <span className="tech text-mustard">
                    {d.day} {d.month} {d.time}
                  </span>
                  <span className="font-semibold">{g.venue}</span>
                  <span className="text-cream-dim">{g.city}</span>
                  {!g.published ? <span className="text-xs text-cream-dim">(masquée)</span> : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-cream-dim">Aucune date à venir.</p>
        )}
      </section>
    </>
  );
}
