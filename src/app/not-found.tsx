import type { Metadata } from "next";
import { NotFoundContent } from "@/components/fun/NotFoundContent";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Pas sur la liste" };

/** Adresses inconnues : même habillage que le site public. */
export default function NotFound() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  );
}
