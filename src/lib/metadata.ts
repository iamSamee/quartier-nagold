import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/** Metadaten pro Seite (Titel, Beschreibung, Canonical, OpenGraph, Twitter, Robots). */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noIndex?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.name}`;
  const url = siteConfig.url + path;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "de_DE",
      siteName: siteConfig.name,
      url,
      title: fullTitle,
      description,
      images: [{ url: siteConfig.url + siteConfig.ogImage, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}
