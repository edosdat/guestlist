"use server";

import { after } from "next/server";
import { gigDate } from "@/lib/dates";
import { HONEYPOT, readForm, validate, type FormState } from "@/lib/forms";
import { notifyApplication, notifyBooking } from "@/lib/notify";
import { createPublicClient } from "@/lib/supabase/public";

const UNAVAILABLE =
  "L'envoi n'a pas abouti : le serveur fait une pause entre deux morceaux. Réessayez dans un instant, vos réponses sont gardées au chaud.";

/** Demande de booking (salles, programmateurs). */
export async function submitBooking(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ["name", "organization", "city", "wished_date", "email", "phone", "message"]);
  if (formData.get(HONEYPOT)) return { status: "success" };

  const errors = validate(values, {
    name: { required: true, max: 120, label: "votre nom" },
    organization: { max: 160, label: "la structure" },
    city: { max: 120, label: "la ville" },
    wished_date: { max: 10, date: true, label: "la date" },
    email: { required: true, max: 254, email: true, label: "votre email, pour qu'on puisse vous répondre" },
    phone: { max: 40, label: "votre téléphone" },
    message: { max: 4000, label: "un message" },
  });
  if (Object.keys(errors).length) {
    return { status: "error", message: "Presque. Certains champs sont à corriger, ils sont signalés en orange.", errors, values };
  }

  const db = createPublicClient();
  if (!db) return { status: "error", message: UNAVAILABLE, values };
  const row = {
    name: values.name,
    organization: values.organization || null,
    city: values.city || null,
    wished_date: values.wished_date || null,
    email: values.email,
    phone: values.phone || null,
    message: values.message || null,
  };
  const { error } = await db.from("booking_requests").insert(row);
  if (error) {
    console.error("[booking] insertion refusée", error.message);
    return { status: "error", message: UNAVAILABLE, values };
  }
  // Email envoyé après la réponse : le visiteur n'attend pas
  after(() => notifyBooking(row));
  return { status: "success" };
}

/** Candidature d'un musicien invité. */
export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ["gig_id", "name", "instrument", "email", "video_url", "message"]);
  if (formData.get(HONEYPOT)) return { status: "success" };

  const errors = validate(values, {
    name: { required: true, max: 120, label: "votre nom" },
    instrument: { required: true, max: 80, label: "votre instrument" },
    email: { required: true, max: 254, email: true, label: "votre email" },
    video_url: { max: 500, url: true, label: "un lien vidéo" },
    message: { max: 4000, label: "un message" },
  });
  const gigId = /^[0-9a-f-]{36}$/i.test(values.gig_id) ? values.gig_id : null;
  if (Object.keys(errors).length) {
    return { status: "error", message: "Presque. Certains champs sont à corriger, ils sont signalés en orange.", errors, values };
  }

  const db = createPublicClient();
  if (!db) return { status: "error", message: UNAVAILABLE, values };
  const row = {
    gig_id: gigId,
    name: values.name,
    instrument: values.instrument,
    email: values.email,
    video_url: values.video_url || null,
    message: values.message || null,
  };
  const { error } = await db.from("guest_applications").insert(row);
  if (error) {
    console.error("[candidature] insertion refusée", error.message);
    return { status: "error", message: UNAVAILABLE, values };
  }
  after(async () => {
    let gigLabel: string | null = null;
    if (gigId) {
      const { data: gig } = await db.from("gigs").select("date, venue, city, is_solidarity").eq("id", gigId).maybeSingle();
      if (gig) {
        const d = gigDate(gig.date);
        gigLabel = `${d.weekday} ${d.day} ${d.monthLong}, ${gig.venue}${gig.city ? ` (${gig.city})` : ""}${gig.is_solidarity ? ", date solidaire" : ""}`;
      }
    }
    await notifyApplication({ ...row, gigLabel });
  });
  return { status: "success" };
}
