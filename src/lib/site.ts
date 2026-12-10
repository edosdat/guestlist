// Réglages globaux du site. Les textes éditables viendront de `site_content` (Supabase).

export const site = {
  name: "Les Sidemen",
  city: "Toulouse",
  tagline: "Funk toulousain. Un artiste invité en tête d'affiche à chaque concert.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export const mainNav = [
  { href: "/groupe", label: "Le groupe" },
  { href: "/invites", label: "Les invités" },
  { href: "/videos", label: "Vidéos" },
  { href: "/agenda", label: "Agenda" },
  { href: "/booking", label: "Booking" },
] as const;

export const musiciansNav = [
  { href: "/musiciens", label: "Comment ça marche" },
  { href: "/musiciens/repertoire", label: "Répertoire" },
  { href: "/musiciens/dates", label: "Dates ouvertes" },
] as const;

// À remplir avec les vrais liens
export const socials = [
  { href: "https://www.instagram.com/", label: "Instagram" },
  { href: "https://www.youtube.com/", label: "YouTube" },
  { href: "https://www.facebook.com/", label: "Facebook" },
] as const;
