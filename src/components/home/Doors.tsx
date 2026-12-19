import Link from "next/link";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { home } from "@/content/site";

/** Deux sorties franches : booker le groupe, ou venir jouer en invité. */
export function Doors() {
  const { book, play } = home.doors;
  return (
    <section aria-label="Et maintenant ?" className="grid md:grid-cols-2">
      <Link href="/booking" className="group flex min-h-[22rem] flex-col justify-between gap-10 bg-orange p-[var(--gutter)] text-ink md:min-h-[30rem]">
        <GrooveTitle as="h2" className="text-[clamp(2.75rem,6.5vw,6rem)] leading-[0.9]">
          {book.title}
        </GrooveTitle>
        <div className="max-w-sm">
          <p className="text-lg">{book.body}</p>
          <span className="mt-6 inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-semibold text-cream transition-transform duration-300 ease-groove group-hover:-translate-y-0.5">
            {book.cta}
          </span>
        </div>
      </Link>
      <Link href="/invites" className="group flex min-h-[22rem] flex-col justify-between gap-10 bg-green p-[var(--gutter)] text-cream md:min-h-[30rem]">
        <GrooveTitle as="h2" className="text-[clamp(2.75rem,6.5vw,6rem)] leading-[0.9]">
          {play.title}
        </GrooveTitle>
        <div className="max-w-sm">
          <p className="text-lg text-cream/90">
            {play.body[0]}
            <br />
            {play.body[1]}
          </p>
          <span className="mt-6 inline-flex min-h-12 items-center rounded-full bg-mustard px-6 font-semibold text-ink transition-transform duration-300 ease-groove group-hover:-translate-y-0.5">
            {play.cta}
          </span>
        </div>
      </Link>
    </section>
  );
}
