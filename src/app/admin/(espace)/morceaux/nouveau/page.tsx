import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SongForm } from "@/components/admin/SongForm";
import { AdminHeader, AdminLoading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Nouveau morceau" };

export default function NewSongPage() {
  return (
    <>
      <Link href="/admin/morceaux" className="text-sm font-semibold text-cream-dim hover:text-cream">
        ← Morceaux
      </Link>
      <div className="mt-4">
        <AdminHeader title="Nouveau morceau" intro="Après la création, vous pourrez marquer la structure et ajouter les partitions." />
      </div>
      <Suspense fallback={<AdminLoading />}>
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  await requireAdmin();
  const db = await createClient();
  const { data } = await db.from("songs").select("style");
  const styles = [...new Set((data ?? []).map((s) => s.style).filter(Boolean))] as string[];
  return <SongForm styles={styles} />;
}
