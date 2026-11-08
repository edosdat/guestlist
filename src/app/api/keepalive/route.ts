import { createPublicClient } from "@/lib/supabase/public";

/**
 * Visite quotidienne (tâche planifiée Vercel, voir vercel.json) : une petite lecture
 * dans Supabase pour que le projet gratuit ne soit pas mis en pause après 7 jours sans activité.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const db = createPublicClient();
  if (!db) return Response.json({ ok: false, message: "Supabase non configuré" }, { status: 500 });
  const { count, error } = await db.from("site_content").select("key", { count: "exact", head: true });
  if (error) return Response.json({ ok: false, message: error.message }, { status: 502 });
  return Response.json({ ok: true, rows: count, at: new Date().toISOString() });
}
