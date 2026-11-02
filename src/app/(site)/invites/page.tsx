import type { Metadata } from "next";
import { EmptyFrame, Polaroid } from "@/components/guests/Polaroid";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { guestsWall } from "@/content/site";
import { getGuests, getSiteContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Le mur des invités",
  description: "Les musiciens venus prendre la chaise libre de The Guest List, concert après concert.",
};

export default async function GuestsPage() {
  const [guests, content] = await Promise.all([getGuests(), getSiteContent()]);

  return (
    <Page className="pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="container-tgl">
        <header className="mb-14 md:mb-20">
          <GrooveTitle as="h1" className="text-giant max-w-[12ch]">
            Le mur des invités
          </GrooveTitle>
          <p className="mt-6 max-w-[46ch] text-lg text-cream-dim md:text-xl">
            {guests.length ? content.guests_intro || guestsWall.intro : guestsWall.empty}
          </p>
        </header>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-16">
          {guests.map((g, i) => (
            <li key={g.id} className={i % 2 ? "sm:mt-8" : undefined}>
              <Polaroid guest={g} index={i} />
            </li>
          ))}
          <li className={guests.length % 2 ? "sm:mt-8" : undefined}>
            <EmptyFrame index={guests.length} />
          </li>
        </ul>
      </div>
    </Page>
  );
}
