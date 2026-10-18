import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Retour du lien de connexion envoyé par email.
 * - `token_hash` (modèle d'email personnalisé) : fonctionne depuis n'importe quel appareil.
 * - `code` (lien par défaut) : doit être ouvert dans le navigateur qui a demandé le lien.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = searchParams.get("next")?.startsWith("/admin") ? searchParams.get("next")! : "/admin";
  const supabase = await createClient();

  const tokenHash = searchParams.get("token_hash");
  const type = (searchParams.get("type") ?? "email") as EmailOtpType;
  const code = searchParams.get("code");

  let ok = false;
  if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  if (ok) return NextResponse.redirect(new URL(next, origin));
  return NextResponse.redirect(new URL(`/admin/connexion?lien=${code ? "autre-navigateur" : "invalide"}`, origin));
}
