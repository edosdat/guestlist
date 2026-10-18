import type { Metadata } from "next";
import { OpenDates } from "@/components/gigs/OpenDates";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { getAgenda } from "@/lib/data";
import { gigDate } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Dates ouvertes",
  description: "Les concerts où The Guest List cherche des musiciens invités, dont les dates solidaires.",
};

export default async function OpenDatesPage() {
  const { upcoming } = await getAgenda();
  const open = upcoming.filter((g) => g.seeking_guests);
  const options = open.map((g) => {
    const d = gigDate(g.date);
    return { id: g.id, label: `${d.weekday} ${d.day} ${d.monthLong}, ${g.venue}${g.city ? ` (${g.city})` : ""}${g.is_solidarity ? ", date solidaire" : ""}` };
  });

  return (
    <Page className="pt-10 pb-24 md:pt-16 md:pb-32">
      <div className="container-tgl">
        <header className="mb-12 md:mb-16">
          <GrooveTitle as="h1" className="text-giant">
            Dates ouvertes
          </GrooveTitle>
          <p className="mt-6 max-w-[36rem] text-lg text-cream-dim md:text-xl">
            Les concerts où il reste une place sur scène. Sur les dates solidaires, tout le cachet revient aux invités.
          </p>
        </header>
        <OpenDates gigs={open} options={options} />
      </div>
    </Page>
  );
}
