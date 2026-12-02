import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Before launch only the public pages are listed. Catalogue pages join once the site opens.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/method", "/rules", "/privacy", "/contact"].map((p) => ({ url: `${site.url}${p}`, changeFrequency: p ? "monthly" : "weekly", priority: p ? 0.5 : 1 }));
}
