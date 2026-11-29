/** Rahmen der öffentlichen Website: Header, Footer, Design aus dem CMS, Live-Vorschau. */
import type { ReactNode } from "react";
import "@/app/globals.css";
import { siteConfig } from "@/config/site";
import { lodgingBusinessSchema, organizationSchema, trackingIsEnabled } from "@/lib/helpers";
import { getCms } from "@/cms/store";
import { themeCss } from "@/cms/theme";
import { CmsBridge, CmsLabelsProvider } from "@/cms/client";
import { BookingProvider } from "./BookingProvider";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileBar } from "./Buttons";
import { Analytics } from "./Analytics";
import { JsonLd } from "./JsonLd";

export async function SiteShell({ children }: { children: ReactNode }) {
  const { t, img, content } = await getCms();
  const analytics = trackingIsEnabled() ? siteConfig.analytics : {};
  // Nur geprüfte Werte (Hex-Farben, feste Schriftliste) - siehe sanitizeContent.
  const css = themeCss(content.theme);
  return (
    <>
      {css && <style id="cms-theme" dangerouslySetInnerHTML={{ __html: css }} />}
      <JsonLd data={lodgingBusinessSchema()} />
      <JsonLd data={organizationSchema()} />
      <CmsLabelsProvider labels={{ "cta.avail": t("cta.avail") }}>
        <BookingProvider analytics={analytics}>
          <a href="#inhalt" className="skip-link">
            Zum Inhalt springen
          </a>
          <Header logo={img(siteConfig.logo)} />
          <main id="inhalt">{children}</main>
          <Footer />
          <MobileBar />
        </BookingProvider>
      </CmsLabelsProvider>
      <Analytics />
      <CmsBridge />
    </>
  );
}
