"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { mainNav, site } from "@/lib/site";
import { cn } from "@/components/ui/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const lenis = useLenis();

  // Fond de l'en-tête dès qu'on quitte le haut de page
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu mobile : bloque le scroll, Échap pour fermer, focus géré
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    // Le reste de la page devient inerte : la touche Tab reste dans le menu
    const behind = document.querySelectorAll<HTMLElement>("main, footer");
    behind.forEach((el) => (el.inert = true));
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis]);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const inMusicians = pathname.startsWith("/musiciens");

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300",
        scrolled && !open ? "bg-ink/85 shadow-[0_1px_0_0_var(--tgl-ink-3)] backdrop-blur-md" : "bg-transparent",
      )}
    >
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-mustard focus:px-4 focus:py-2 focus:text-ink"
      >
        Aller au contenu
      </a>

      <div className="container-tgl flex h-16 items-center justify-between gap-6 md:h-20">
        <Link
          href="/"
          className={cn(
            "font-display-black relative z-[61] text-[1.375rem] leading-none tracking-tight transition-colors md:text-2xl",
            open && "text-ink",
          )}
          aria-label={`${site.name}, accueil`}
        >
          The Guest List
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-[0.9375rem] font-medium transition-colors duration-200",
                isActive(item.href) ? "bg-cream text-ink" : "text-cream hover:text-mustard",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/musiciens"
            aria-current={inMusicians ? "page" : undefined}
            className={cn(
              "ml-3 rounded-full px-4 py-2 text-[0.9375rem] font-semibold ring-2 ring-inset transition-colors duration-200",
              inMusicians ? "bg-mustard text-ink ring-mustard" : "text-mustard ring-mustard hover:bg-mustard hover:text-ink",
            )}
          >
            Espace musiciens
          </Link>
          <Link
            href="/admin"
            aria-label="Admin du groupe"
            title="Admin du groupe"
            className="ml-1 flex size-10 items-center justify-center rounded-full text-cream-dim transition-colors hover:bg-ink-2 hover:text-cream"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[1.1rem]">
              <rect x="4" y="9" width="12" height="8" rx="2" fill="currentColor" />
              <path d="M7 9V6.5a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </Link>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          className="relative z-[61] -mr-2 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-semibold md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span className={cn("transition-colors", open && "text-ink")}>{open ? "Fermer" : "Menu"}</span>
          <span aria-hidden="true" className="relative block h-3 w-6">
            <span
              className={cn(
                "absolute left-0 h-0.5 w-6 rounded-full transition-all duration-300 ease-groove",
                open ? "top-1.5 rotate-45 bg-ink" : "top-0 bg-cream",
              )}
            />
            <span
              className={cn(
                "absolute left-0 h-0.5 rounded-full transition-all duration-300 ease-groove",
                open ? "top-1.5 w-6 -rotate-45 bg-ink" : "top-2.5 w-4 bg-cream",
              )}
            />
          </span>
        </button>
      </div>

      {/* Menu plein écran mobile : orange brûlé, liens énormes */}
      <div
        id="menu-mobile"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!open}
        className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-orange px-[var(--gutter)] pt-24 pb-10 text-ink md:hidden"
      >
        <nav aria-label="Navigation mobile" className="flex flex-1 flex-col">
          <ul className="flex flex-col">
            {mainNav.map((item, i) => (
              <li key={item.href} className="menu-item" style={{ "--i": i } as React.CSSProperties}>
                <Link
                  ref={i === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="font-display-black block py-1 text-[clamp(3rem,15vw,5rem)] leading-[0.95] aria-[current=page]:italic"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-4 pt-10">
            <Link
              href="/musiciens"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-ink px-6 text-lg font-semibold text-mustard"
            >
              Espace musiciens
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 font-semibold text-ink ring-2 ring-inset ring-ink/70"
            >
              <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4">
                <rect x="4" y="9" width="12" height="8" rx="2" fill="currentColor" />
                <path d="M7 9V6.5a3 3 0 0 1 6 0V9" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              Admin du groupe
            </Link>
            <p className="text-sm font-medium text-ink/80">{site.city}, et partout où on nous invite.</p>
          </div>
        </nav>
      </div>
    </header>
  );
}
