// Petits utilitaires partagés par l'admin (serveur et navigateur).

/** « C'est la vie (démo) » → « c-est-la-vie-demo » */
export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Identifiant YouTube depuis une URL (watch, youtu.be, shorts, embed, live) ou l'identifiant seul. */
export function youtubeIdFrom(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);
  return m ? m[1] : null;
}

const TZ = "Europe/Paris";

function parisOffsetMs(utcMs: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: TZ,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(utcMs))
      .map((x) => [x.type, x.value]),
  );
  const wall = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return wall - utcMs;
}

/** « 2026-11-07 » + « 21:00 » (heure de Paris) → ISO UTC */
export function parisLocalToIso(day: string, time: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const [h, mi] = (time || "20:30").split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h || 0, mi || 0);
  const offset = parisOffsetMs(guess - parisOffsetMs(guess));
  return new Date(guess - offset).toISOString();
}

/** ISO UTC → { day: « 2026-11-07 », time: « 21:00 » } à l'heure de Paris */
export function isoToParisLocal(iso: string): { day: string; time: string } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

/** « 1:10 », « 70 », « 1:02:03 » → secondes (null si illisible) */
export function parseTimecode(s: string): number | null {
  const t = s.trim().replace(",", ".");
  if (!t) return null;
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  const parts = t.split(":");
  if (parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return null;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}

/** Limite « à venir / passée » : une date reste à venir jusqu'au lendemain matin. */
export function upcomingCutoffMs(): number {
  return Date.now() - 12 * 3600 * 1000;
}

/** Chemin unique dans un bucket : « dossier/1760000000000-nom-du-fichier.pdf » */
export function storagePath(folder: string, fileName: string): string {
  const safe = fileName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-");
  return `${folder}/${Date.now()}-${safe}`;
}
