import { ButtonLink } from "@/components/ui/Button";
import { GrooveTitle } from "@/components/ui/GrooveTitle";
import { Page } from "@/components/ui/Page";
import { site } from "@/lib/site";

// Accueil provisoire : la vraie page arrive à l'étape 2 (hero vidéo, CTA, etc.)
export default function Home() {
  return (
    <Page className="flex min-h-svh flex-col justify-end pt-28 pb-16">
      <div className="container-tgl">
        <GrooveTitle as="h1" className="text-mega text-cream">
          The Guest List
        </GrooveTitle>
        <p className="mt-6 max-w-xl text-lg text-cream-dim md:text-xl">{site.tagline}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/booking" size="lg">
            Nous booker
          </ButtonLink>
          <ButtonLink href="/musiciens" size="lg" variant="secondary">
            Jouer avec nous
          </ButtonLink>
        </div>
      </div>
    </Page>
  );
}
