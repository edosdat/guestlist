import Link from "next/link";
import { KnockTarget } from "@/components/fun/EasterEgg";
import { mainNav, musiciansNav, site, socials } from "@/lib/site";

// Année figée au build (cacheComponents interdit new Date() non mis en cache)
async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-mustard text-ink">
      <div className="container-tgl grid gap-12 pt-16 pb-8 md:grid-cols-12 md:pt-24">
        <div className="md:col-span-5">
          <p className="max-w-md font-display text-3xl leading-tight font-semibold tracking-tight [font-variation-settings:'SOFT'_100] md:text-4xl">
            <span className="block">Un groupe. Un invité.</span>
            <span className="block">Une couleur différente à chaque session.</span>
            <span className="block">Et une piste de danse qui ne demande rien à personne.</span>
          </p>
          <Link
            href="/booking"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-ink px-6 font-semibold text-cream transition-colors hover:bg-green"
          >
            Nous booker
          </Link>
        </div>

        <nav aria-label="Pied de page" className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3">
          <div>
            <h2 className="font-display-black mb-3 text-lg">Le groupe</h2>
            <ul className="space-y-2">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display-black mb-3 text-lg">Musiciens</h2>
            <ul className="space-y-2">
              {musiciansNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="underline-offset-4 hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display-black mb-3 text-lg">Ailleurs</h2>
            <ul className="space-y-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {/* Le nom en énorme, coupé en bas comme la tranche d'une pochette */}
      <KnockTarget>
        <p aria-hidden="true" className="font-display-black -mb-[0.2em] text-center text-[15vw] leading-[0.8] whitespace-nowrap text-ink">
          Les Sidemen
        </p>
      </KnockTarget>

      <div className="relative bg-ink text-cream-dim">
        <div className="container-tgl flex flex-col gap-2 py-5 text-sm md:flex-row md:items-center md:justify-between">
          <p>
            © <CurrentYear /> {site.name}, {site.city}
          </p>
          <p>Aucun musicien n&apos;a été maltraité pendant le soundcheck.</p>
          <Link href="/admin" className="underline-offset-4 hover:text-cream hover:underline">
            Admin du groupe
          </Link>
        </div>
      </div>
    </footer>
  );
}
