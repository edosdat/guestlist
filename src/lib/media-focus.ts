/** Cadrage vertical de la vidéo d'accueil (0 = haut, 100 = bas), clé `hero_video_focus`. */
export function heroFocus(value: string | null | undefined): number {
  const n = Number.parseFloat(value ?? "");
  return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 50;
}
