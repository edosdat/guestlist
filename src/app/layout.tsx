import type { Metadata, Viewport } from "next";
import { dmSans, fraunces, frauncesItalic, jetbrains } from "@/lib/fonts";
import { getSiteContent } from "@/lib/data";
import { site } from "@/lib/site";
import "./globals.css";

// Titre et description suivent l'accroche éditée dans /admin (aperçus de partage compris)
export async function generateMetadata(): Promise<Metadata> {
  const { hero_tagline } = await getSiteContent();
  const description = hero_tagline || site.tagline;
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name}, ${site.city}`,
      template: `%s | ${site.name}`,
    },
    description,
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: site.name,
      title: site.name,
      description,
    },
    twitter: { card: "summary_large_image", title: site.name, description },
  };
}

export const viewport: Viewport = {
  themeColor: "#141110",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${frauncesItalic.variable} ${dmSans.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
