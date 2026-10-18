import type { Metadata } from "next";
import { Suspense } from "react";
import { Inbox, type InboxItem } from "@/components/admin/Inbox";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { gigDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Booking" };

export default function BookingAdminPage() {
  return (
    <>
      <AdminHeader title="Booking" intro="Les demandes des salles, bars et programmateurs." />
      <Suspense fallback={<AdminLoading />}>
        <List />
      </Suspense>
    </>
  );
}

async function List() {
  await requireAdmin();
  const db = await createClient();
  const { data, error } = await db.from("booking_requests").select("*").order("created_at", { ascending: false });
  if (error) return <p className="text-orange-hot">Impossible de charger les demandes : {error.message}</p>;

  const items: InboxItem[] = data.map((b) => {
    const c = gigDate(b.created_at);
    const wished = b.wished_date ? gigDate(`${b.wished_date}T12:00:00Z`) : null;
    return {
      id: b.id,
      status: b.status,
      created: `${c.day} ${c.month}, ${c.time}`,
      title: b.name,
      subtitle: [b.organization, b.city].filter(Boolean).join(", ") || "Structure non précisée",
      email: b.email,
      phone: b.phone,
      details: wished ? [{ label: "Date souhaitée", value: `${wished.weekday} ${wished.day} ${wished.monthLong} ${wished.year}` }] : [],
      message: b.message,
      replySubject: "The Guest List : votre demande de booking",
    };
  });
  return <Inbox table="booking_requests" items={items} empty="Aucune demande de booking pour l'instant." />;
}
