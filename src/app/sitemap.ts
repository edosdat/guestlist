import type { MetadataRoute } from "next";
import { getSongs } from "@/lib/data";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const pages: Array<[string, number]> = [
    ["", 1],
    ["/groupe", 0.8],
    ["/invites", 0.7],
    ["/agenda", 0.9],
    ["/booking", 0.8],
    ["/videos", 0.7],
    ["/musiciens", 0.6],
    ["/musiciens/repertoire", 0.6],
    ["/musiciens/dates", 0.6],
  ];
  const songs = await getSongs();
  return [
    ...pages.map(([path, priority]) => ({ url: `${base}${path}`, priority })),
    ...songs.map((s) => ({ url: `${base}/musiciens/repertoire/${s.slug}`, priority: 0.4 })),
  ];
}
