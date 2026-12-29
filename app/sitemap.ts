import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/", "/tutoring", "/tutoring/early-years", "/tutoring/primary",
    "/home-education/explorers", "/home-education/curriculum", "/books", "/free-resources",
    "/how-we-teach", "/about", "/enquire", "/privacy", "/terms",
  ];
  return paths.map((p) => ({
    url: new URL(p, site.siteUrl).toString(),
    changeFrequency: p === "/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : p === "/privacy" || p === "/terms" ? 0.3 : 0.8,
  }));
}
