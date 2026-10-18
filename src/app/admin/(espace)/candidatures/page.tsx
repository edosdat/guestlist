import type { Metadata } from "next";
import { Suspense } from "react";
import { Inbox, type InboxItem } from "@/components/admin/Inbox";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { gigDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Candidatures" };

export default function ApplicationsPage() {
  return (
    <>
      <AdminHeader title="Candidatures" intro="Les musiciens qui veulent jouer avec vous." />
      <Suspense fallback={<AdminLoading />}>
        <List />
      </Suspense>
    </>
  );
}

const sent = (iso: string) => {
  const d = gigDate(iso);
  return `${d.day} ${d.month}, ${d.time}`;
};

async function List() {
  await requireAdmin();
  const db = await createClient();
  const { data, error } = await db
    .from("guest_applications")
    .select("*, gig:gigs(venue, date, is_solidarity)")
    .order("created_at", { ascending: false });
  if (error) return <p className="text-orange-hot">Impossible de charger les candidatures : {error.message}</p>;

  type Row = (typeof data)[number] & { gig: { venue: string; date: string; is_solidarity: boolean } | null };
  const items: InboxItem[] = (data as Row[]).map((a) => {
    const g = a.gig ? gigDate(a.gig.date) : null;
    return {
      id: a.id,
      status: a.status,
      created: sent(a.created_at),
      title: a.name,
      subtitle: a.instrument,
      email: a.email,
      link: a.video_url,
      linkLabel: "Voir la vidéo",
      details: [{ label: "Date", value: a.gig && g ? `${g.day} ${g.month}, ${a.gig.venue}${a.gig.is_solidarity ? " (solidaire)" : ""}` : "Peu importe" }],
      message: a.message,
      replySubject: "The Guest List : votre candidature",
    };
  });
  return <Inbox table="guest_applications" items={items} empty="Aucune candidature pour l'instant." />;
}
