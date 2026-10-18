import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Client en lecture seule pour le contenu public, sans cookies :
 * utilisable dans les fonctions "use cache" (pages statiques).
 * Renvoie null si les variables d'environnement manquent.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** URL publique d'une partition : chemin du site (démo) ou fichier du bucket « scores ». */
export function scoreUrl(filePath: string): string {
  if (filePath.startsWith("/") || /^https?:\/\//.test(filePath)) return filePath;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${base}/storage/v1/object/public/scores/${filePath.split("/").map(encodeURIComponent).join("/")}`;
}

/** Lien de téléchargement (Supabase force le téléchargement avec ?download=nom). */
export function scoreDownloadUrl(filePath: string, fileName: string): string {
  const url = scoreUrl(filePath);
  if (url.startsWith("/")) return url;
  return `${url}?download=${encodeURIComponent(fileName)}`;
}
