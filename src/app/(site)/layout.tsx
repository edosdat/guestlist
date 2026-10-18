import { EasterEgg } from "@/components/fun/EasterEgg";
import { Grain } from "@/components/layout/Grain";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";

/** Habillage du site public (l'admin a le sien). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <SiteHeader />
      {children}
      <SiteFooter />
      <Grain />
      <EasterEgg />
    </SmoothScroll>
  );
}
