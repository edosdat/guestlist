import type { Metadata } from "next";
import { BookingForm } from "@/components/forms/BookingForm";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { home } from "@/content/site";

export const metadata: Metadata = {
  title: "Booking",
  description: "Programmer The Guest List : formules, durées, et demande de date.",
};

export default function BookingPage() {
  return (
    <Page className="pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="container-tgl">
        <header className="mb-12 md:mb-16">
          <GrooveTitle as="h1" className="text-mega">
            Booking
          </GrooveTitle>
          <p className="mt-6 max-w-[34rem] text-lg text-cream-dim md:text-xl">
            Un bar, une salle, un festival, une soirée privée : dites-nous où et quand, on vous répond par email.
          </p>
        </header>

        <div className="grid gap-14 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <BookingForm />
          <aside aria-labelledby="formules" className="lg:pt-1">
            <div className="rounded-[1.5rem] bg-ink-2 p-6 ring-1 ring-ink-3 md:p-8 lg:sticky lg:top-28">
              <h2 id="formules" className="font-display-black text-2xl">
                Bon à savoir
              </h2>
              <dl className="mt-5 divide-y divide-ink-3">
                {home.forVenues.items.map((item) => (
                  <div key={item.term} className="py-3">
                    <dt className="font-semibold text-mustard">{item.term}</dt>
                    <dd className="mt-1 text-cream-dim">{item.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </Page>
  );
}
