import Link from "next/link";
import { Suspense } from "react";
import { AdminNav, AdminNavFallback } from "@/components/admin/AdminNav";
import { signOut } from "@/lib/admin/session-actions";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-40 border-b border-ink-3 bg-ink/95 backdrop-blur">
        <div className="flex h-14 items-center justify-between gap-4 px-[var(--gutter)]">
          <Link href="/admin" className="font-display-black text-lg">
            The Guest List <span className="font-sans text-sm font-semibold text-mustard">admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm font-semibold">
            <Link href="/" className="text-cream-dim hover:text-cream" target="_blank">
              Voir le site
            </Link>
            <form action={signOut}>
              <button type="submit" className="text-cream-dim hover:text-cream">
                Déconnexion
              </button>
            </form>
          </div>
        </div>
        <div className="lg:hidden">
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-10 lg:px-[var(--gutter)]">
        <aside className="sticky top-20 hidden w-52 shrink-0 self-start pt-8 lg:block">
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
        </aside>
        <main id="contenu" className="min-w-0 flex-1 px-[var(--gutter)] py-8 pb-24 lg:px-0">
          {children}
        </main>
      </div>
    </div>
  );
}
