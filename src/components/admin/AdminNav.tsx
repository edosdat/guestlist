"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/morceaux", label: "Morceaux" },
  { href: "/admin/dates", label: "Dates" },
  { href: "/admin/invites", label: "Invités" },
  { href: "/admin/candidatures", label: "Candidatures" },
  { href: "/admin/booking", label: "Booking" },
  { href: "/admin/contenus", label: "Contenus" },
];

/** Navigation sans état actif, affichée le temps que l'adresse soit connue. */
export function AdminNavFallback() {
  return <NavLinks pathname="" />;
}

export function AdminNav() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string }) {
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto px-[var(--gutter)] pb-3 [scrollbar-width:none] lg:flex-col lg:px-0 lg:pb-0">
        {ITEMS.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-10 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors lg:rounded-xl",
                active(item.href) ? "bg-mustard text-ink" : "text-cream-dim hover:bg-ink-2 hover:text-cream",
              )}
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
