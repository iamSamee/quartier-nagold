import type { MetadataRoute } from "next";
import { siteConfig, landingPages } from "@/config/site";

/** /sitemap.xml - generiert aus den Landingpages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/impressum", "/datenschutz", ...landingPages.map((p) => `/${p.slug}`)];
  return paths.map((path) => ({
    url: siteConfig.url + path,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1.0 : 0.7,
  }));
}
