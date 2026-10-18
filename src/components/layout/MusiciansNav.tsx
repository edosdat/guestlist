"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { musiciansNav } from "@/lib/site";

/** Onglets de l'espace musiciens. */
export function MusiciansNav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/musiciens" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <nav aria-label="Espace musiciens" className="container-tgl">
      <ul className="-mx-1 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
        {musiciansNav.map((item) => (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "inline-flex min-h-10 items-center rounded-full px-4 text-[0.9375rem] font-medium transition-colors",
                isActive(item.href) ? "bg-mustard text-ink" : "text-cream-dim hover:text-cream",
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
