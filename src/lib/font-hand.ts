import { Caveat } from "next/font/google";

// Écriture manuscrite, comme une annotation au crayon sur une partition.
// Importée uniquement par la page /invites : aucun poids ailleurs.
export const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-hand",
  display: "swap",
  preload: false,
});
