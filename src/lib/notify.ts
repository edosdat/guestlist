// Notifications email des formulaires publics, via l'API Resend (sans SDK).
// Variables : RESEND_API_KEY (obligatoire pour envoyer), NOTIFY_EMAIL, RESEND_FROM (facultatives).
// Sans clé, rien n'est envoyé : la demande reste enregistrée en base et visible dans l'admin.

import { site } from "@/lib/site";

type Row = [label: string, value: string | null | undefined];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function render(title: string, rows: Row[], message: string | null | undefined, adminPath: string) {
  const filled = rows.filter(([, v]) => v);
  const adminUrl = `${site.url.replace(/\/$/, "")}${adminPath}`;
  const html = `<div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;color:#141110">
  <h2 style="margin:0 0 16px;font-size:22px">${esc(title)}</h2>
  <table style="border-collapse:collapse;width:100%;font-size:15px">
    ${filled
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 12px 6px 0;color:#666;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(String(v))}</td></tr>`,
      )
      .join("")}
  </table>
  ${message ? `<p style="margin:16px 0;padding:14px;background:#F3E9D7;border-radius:10px;white-space:pre-line;font-size:15px">${esc(message)}</p>` : ""}
  <p style="margin:20px 0 0"><a href="${esc(adminUrl)}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#D9531E;color:#141110;font-weight:bold;text-decoration:none">Voir dans l'admin</a></p>
  <p style="margin:16px 0 0;color:#888;font-size:12px">Répondez directement à cet email pour écrire à la personne.</p>
</div>`;
  const text = [title, "", ...filled.map(([k, v]) => `${k} : ${v}`), message ? `\n${message}` : "", "", `Admin : ${adminUrl}`].join("\n");
  return { html, text };
}

async function send(subject: string, replyTo: string, body: { html: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const to = (process.env.NOTIFY_EMAIL || "edosdat@gmail.com").split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.RESEND_FROM || "The Guest List <onboarding@resend.dev>";
  try {
    const res = await fetch(`${process.env.RESEND_API_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, reply_to: replyTo, ...body }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[notify] Resend a refusé l'envoi", res.status, await res.text());
  } catch (e) {
    console.error("[notify] envoi impossible", e instanceof Error ? e.message : e);
  }
}

export function notifyBooking(b: {
  name: string;
  organization: string | null;
  city: string | null;
  wished_date: string | null;
  email: string;
  phone: string | null;
  message: string | null;
}) {
  const where = [b.organization, b.city].filter(Boolean).join(", ");
  const date = b.wished_date
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${b.wished_date}T12:00:00Z`))
    : null;
  return send(
    `Booking : ${b.name}${where ? ` (${where})` : ""}`,
    b.email,
    render(
      "Nouvelle demande de booking",
      [
        ["Nom", b.name],
        ["Structure", b.organization],
        ["Ville", b.city],
        ["Date souhaitée", date],
        ["Email", b.email],
        ["Téléphone", b.phone],
      ],
      b.message,
      "/admin/booking",
    ),
  );
}

export function notifyApplication(a: {
  name: string;
  instrument: string;
  email: string;
  video_url: string | null;
  message: string | null;
  gigLabel: string | null;
}) {
  return send(
    `Candidature : ${a.name}, ${a.instrument}`,
    a.email,
    render(
      "Nouvelle candidature d'un musicien",
      [
        ["Nom", a.name],
        ["Instrument", a.instrument],
        ["Date", a.gigLabel ?? "Peu importe"],
        ["Email", a.email],
        ["Vidéo", a.video_url],
      ],
      a.message,
      "/admin/candidatures",
    ),
  );
}
