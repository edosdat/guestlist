// Dates affichées à l'heure de Toulouse, quel que soit le fuseau du serveur ou du visiteur.
const TZ = "Europe/Paris";

const parts = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, ...opts }).format(new Date(iso));

export function gigDate(iso: string) {
  return {
    day: parts(iso, { day: "numeric" }),
    month: parts(iso, { month: "short" }).replace(".", ""),
    monthLong: parts(iso, { month: "long" }),
    weekday: parts(iso, { weekday: "long" }),
    year: parts(iso, { year: "numeric" }),
    time: parts(iso, { hour: "2-digit", minute: "2-digit" }).replace(":", "h"),
    full: parts(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
  };
}

/** « 2026-03-14 » → « mars 2026 » (date de passage d'un invité, sans heure) */
export function monthYear(day: string): string {
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${day}T12:00:00Z`));
}
