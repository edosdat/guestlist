import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type AdminState =
  | { status: "admin"; email: string }
  | { status: "forbidden"; email: string }
  | { status: "anonymous" };

/** Lit la session (cookies) et vérifie la liste blanche `admins` (RLS : seul un admin voit la table). */
export async function getAdminState(): Promise<AdminState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { status: "anonymous" };
  const { data } = await supabase.from("admins").select("email").limit(1);
  return data?.length ? { status: "admin", email: user.email } : { status: "forbidden", email: user.email };
}

/** À appeler en tête de chaque page d'admin (dans un <Suspense>). */
export async function requireAdmin() {
  // Pages d'admin : toujours calculées à la demande (heure courante, données fraîches)
  await connection();
  const state = await getAdminState();
  if (state.status === "anonymous") redirect("/admin/connexion");
  if (state.status === "forbidden") redirect("/admin/connexion?acces=refuse");
  return state;
}

/** Client Supabase authentifié pour les Server Actions d'admin ; refuse si l'appelant n'est pas admin. */
export async function adminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Session expirée : reconnectez-vous.");
  const { data } = await supabase.from("admins").select("email").limit(1);
  if (!data?.length) throw new Error("Cette adresse n'a pas accès à l'admin.");
  return supabase;
}
