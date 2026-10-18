import type { Metadata } from "next";
import { NotFoundContent } from "@/components/fun/NotFoundContent";

export const metadata: Metadata = { title: "Pas sur la liste" };

export default function NotFound() {
  return <NotFoundContent />;
}
