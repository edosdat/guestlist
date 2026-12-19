import { EmptyFrame, Polaroid } from "@/components/guests/Polaroid";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { guestsWall } from "@/content/site";
import { getGuests, getSiteContent } from "@/lib/data";

/**
 * Le mur des invités (polaroïds). Pleine page (h1, ancien /invites) ou en section (h2).
 * Données : table `guests`, admin /admin/invites.
 */
export async function GuestsWall({
  title = "Le mur des invités",
  as = "h1",
  intro,
  emptyHref,
}: {
  title?: string;
  as?: "h1" | "h2";
  intro?: string;
  /** Cible du cadre vide « Votre photo ici ? » */
  emptyHref?: string;
}) {
  const [guests, content] = await Promise.all([getGuests(), getSiteContent()]);

  return (
    <div className="container-tgl">
      <header className="mb-14 md:mb-20">
        <GrooveTitle as={as} className={as === "h1" ? "text-giant max-w-[12ch]" : "text-title max-w-[16ch]"}>
          {title}
        </GrooveTitle>
        <p className="mt-6 max-w-[46ch] text-lg text-cream-dim md:text-xl">
          {intro ?? (guests.length ? content.guests_intro || guestsWall.intro : guestsWall.empty)}
        </p>
      </header>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-16">
        {guests.map((g, i) => (
          <li key={g.id} className={i % 2 ? "sm:mt-8" : undefined}>
            <Polaroid guest={g} index={i} />
          </li>
        ))}
        <li className={guests.length % 2 ? "sm:mt-8" : undefined}>
          <EmptyFrame index={guests.length} href={emptyHref} />
        </li>
      </ul>
    </div>
  );
}
