"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  step: "email" | "sent";
  email?: string;
  error?: string;
};

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Envoie le lien et le code de connexion par email. */
export async function sendLogin(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return { step: "email", email, error: "Cette adresse email n'est pas valide." };

  const h = await headers();
  const origin = h.get("origin") ?? `https://${h.get("host")}`;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/admin`, shouldCreateUser: true },
  });
  if (error) {
    const tooMany = error.status === 429 || /rate|limit/i.test(error.message);
    return {
      step: "email",
      email,
      error: tooMany
        ? "Trop de demandes d'affilée. Attendez quelques minutes avant de redemander un lien."
        : "L'email n'a pas pu partir. Réessayez dans un instant.",
    };
  }
  return { step: "sent", email };
}

export type CodeState = { error?: string };

/** Connexion avec le code à 6 chiffres reçu par email. */
export async function verifyCode(_prev: CodeState, formData: FormData): Promise<CodeState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const token = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6,10}$/.test(token)) return { error: "Le code fait 6 chiffres." };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) return { error: "Code incorrect ou expiré. Redemandez un email si besoin." };
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/connexion");
}
