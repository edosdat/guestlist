import type { Metadata } from "next";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SolidarityBadge, Tag, Tech } from "@/components/ui/Badge";
import { Input, Textarea } from "@/components/ui/Field";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { Reveal } from "@/components/ui/Reveal";
import { Vinyl } from "@/components/ui/Vinyl";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const palette = [
  { name: "Noir profond", hex: "#141110", cls: "bg-ink ring-1 ring-ink-3", text: "text-cream" },
  { name: "Crème", hex: "#F3E9D7", cls: "bg-cream", text: "text-ink" },
  { name: "Orange brûlé", hex: "#D9531E", cls: "bg-orange", text: "text-ink" },
  { name: "Moutarde", hex: "#E3A62F", cls: "bg-mustard", text: "text-ink" },
  { name: "Vert bouteille", hex: "#1F4D3A", cls: "bg-green", text: "text-cream" },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-ink-3 py-14 md:py-20">
      <h2 className="font-display-black mb-8 text-title">{title}</h2>
      {children}
    </section>
  );
}

export default function StyleGuide() {
  return (
    <Page className="pt-28 pb-24">
      <div className="container-tgl">
        <header className="grid items-end gap-10 pb-14 md:grid-cols-[1fr_auto]">
          <div>
            <GrooveTitle as="h1" className="text-giant">
              Design system
            </GrooveTitle>
            <p className="mt-6 max-w-xl text-cream-dim">
              Les briques du site, au même endroit. Survolez les titres, faites défiler pour voir tourner le disque.
            </p>
          </div>
          <Vinyl className="w-40 md:w-56" />
        </header>

        <Block title="Couleurs">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {palette.map((c) => (
              <li key={c.hex} className={`${c.cls} ${c.text} flex aspect-[4/5] flex-col justify-end rounded-3xl p-4`}>
                <span className="font-semibold">{c.name}</span>
                <span className="tech opacity-80">{c.hex}</span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Typographie">
          <div className="space-y-10">
            <div>
              <p className="mb-2 text-sm text-cream-dim">Fraunces Black, soft, serrée</p>
              <GrooveTitle className="text-mega">Groove</GrooveTitle>
            </div>
            <div>
              <p className="mb-2 text-sm text-cream-dim">Fraunces italique, pour les phrases d&apos;ambiance</p>
              <p className="font-display-soft max-w-3xl text-3xl leading-tight md:text-5xl">
                Le trio joue. Les invités arrivent. Personne ne sait qui a apporté le tambourin.
              </p>
            </div>
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <p className="mb-2 text-sm text-cream-dim">DM Sans, texte courant</p>
                <p className="max-w-prose">
                  Les Sidemen, c&apos;est un trio basse, batterie et sax. Sur chaque date, des musiciens invités nous
                  rejoignent : une voix, des cuivres, des percussions. Le répertoire, les partitions et la structure des
                  morceaux sont en ligne pour qu&apos;ils arrivent prêts.
                </p>
              </div>
              <div>
                <p className="mb-2 text-sm text-cream-dim">JetBrains Mono, infos techniques</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
                  <dt className="text-cream-dim">Tonalité</dt>
                  <dd><Tech>Fa mineur</Tech></dd>
                  <dt className="text-cream-dim">Tempo</dt>
                  <dd><Tech>104 bpm</Tech></dd>
                  <dt className="text-cream-dim">Solos</dt>
                  <dd><Tech>02:41</Tech></dd>
                </dl>
              </div>
            </div>
          </div>
        </Block>

        <Block title="Boutons">
          <div className="flex flex-wrap items-center gap-4">
            <ButtonLink href="/booking" size="lg">Nous booker</ButtonLink>
            <ButtonLink href="/musiciens" size="lg" variant="secondary">Jouer avec nous</ButtonLink>
            <Button>Envoyer</Button>
            <Button variant="secondary">Tout télécharger</Button>
            <ButtonLink href="/musiciens/repertoire" variant="ghost">Voir le répertoire</ButtonLink>
            <Button disabled>Indisponible</Button>
          </div>
        </Block>

        <Block title="Étiquettes">
          <div className="flex flex-wrap items-center gap-3">
            <Tag>Afro-funk</Tag>
            <Tag tone="mustard">Jazz</Tag>
            <Tag tone="orange">Nouveau</Tag>
            <Tag tone="green">Traité</Tag>
            <SolidarityBadge />
          </div>
        </Block>

        <Block title="Formulaire">
          <form className="grid max-w-2xl gap-6 md:grid-cols-2">
            <Input label="Nom" name="name" required autoComplete="name" />
            <Input label="Instrument" name="instrument" placeholder="Trompette, voix, congas…" />
            <Input
              label="Email"
              name="email"
              type="email"
              required
              className="md:col-span-2"
              error="Il manque l'arobase. Elle est peut-être partie en tournée."
              defaultValue="moi.exemple.fr"
            />
            <Textarea
              label="Message"
              name="message"
              className="md:col-span-2"
              hint="Dites-nous ce que vous jouez et sur quelle date."
            />
            <div className="md:col-span-2">
              <Button type="button" size="lg">Envoyer ma candidature</Button>
            </div>
          </form>
        </Block>

        <Block title="Révélation au scroll">
          <Reveal>
            <p className="font-display-black text-giant text-orange">Ça arrive.</p>
          </Reveal>
        </Block>
      </div>
    </Page>
  );
}
