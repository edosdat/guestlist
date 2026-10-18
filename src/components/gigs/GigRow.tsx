import type { ReactNode } from "react";
import { SolidarityBadge, Tag } from "@/components/ui/Badge";
import { cn } from "@/components/ui/cn";
import { gigDate } from "@/lib/dates";
import type { Gig } from "@/lib/supabase/types";

/** Une ligne d'affiche de tournée : grosse date, lieu, détails. */
export function GigRow({
  gig,
  highlight,
  showSeeking = true,
  action,
}: {
  gig: Gig;
  highlight?: boolean;
  showSeeking?: boolean;
  action?: ReactNode;
}) {
  const d = gigDate(gig.date);
  return (
    <article className="grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-4 border-t border-ink-3 py-7 md:grid-cols-[7rem_1fr_auto] md:gap-x-10 md:py-9">
      <p className="row-span-2 md:row-span-1">
        <time dateTime={gig.date} className="flex flex-col leading-none">
          <span className={cn("font-display-black text-5xl md:text-7xl", highlight ? "text-mustard" : "text-cream")}>{d.day}</span>
          <span className="mt-1 text-lg font-semibold md:text-xl">{d.month}</span>
          <span className="sr-only">{d.year}</span>
        </time>
      </p>
      <div className="min-w-0">
        <h3 className="font-display-black text-2xl leading-tight md:text-4xl">{gig.venue}</h3>
        <p className="mt-1 text-cream-dim">
          <span className="capitalize">{d.weekday}</span>
          {gig.city ? <span>, {gig.city}</span> : null}
          <span className="tech ml-3 text-mustard">{d.time}</span>
        </p>
        {gig.description ? <p className="mt-3 max-w-[40rem] text-cream-dim">{gig.description}</p> : null}
      </div>
      <div className="col-start-2 flex flex-wrap items-start gap-3 md:col-start-3 md:max-w-[17rem] md:justify-end">
        {gig.is_solidarity ? <SolidarityBadge /> : null}
        {showSeeking && gig.seeking_guests ? <Tag tone="mustard">On cherche des invités</Tag> : null}
        {action}
      </div>
    </article>
  );
}
