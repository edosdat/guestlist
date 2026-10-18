import { readdir } from "node:fs/promises";
import path from "node:path";

/**
 * Inventaire de public/media, lu au build.
 * Déposer un fichier au bon nom suffit : il remplace le placeholder au prochain déploiement.
 */
export async function getMediaFiles(): Promise<string[]> {
  "use cache";
  try {
    return await readdir(path.join(process.cwd(), "public", "media"));
  } catch {
    return [];
  }
}

export async function mediaSrc(name: string): Promise<string | null> {
  const files = await getMediaFiles();
  return files.includes(name) ? `/media/${name}` : null;
}

/** Photos de la galerie : photo-live-*.jpg, triées par nom. */
export async function livePhotos(): Promise<string[]> {
  const files = await getMediaFiles();
  return files
    .filter((f) => /^photo-live-.+\.(jpe?g|png|webp|avif)$/i.test(f))
    .sort()
    .map((f) => `/media/${f}`);
}
