import { DM_Sans, Fraunces, JetBrains_Mono } from "next/font/google";

// Fraunces droit, pour les titres : seule police display préchargée.
// Axe SOFT = rondeur 70s, opsz = dessin optimisé pour les grandes tailles.
export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

// Fraunces italique, pour les phrases d'ambiance (jamais au-dessus de la ligne de flottaison) : pas préchargé.
export const frauncesItalic = Fraunces({
  subsets: ["latin"],
  style: "italic",
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces-italic",
  display: "swap",
  preload: false,
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

// Uniquement pour les infos techniques : pas préchargé.
export const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});
