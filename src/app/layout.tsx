import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { lodgingBusinessSchema, organizationSchema, trackingIsEnabled } from "@/lib/helpers";
import { BookingProvider } from "@/components/BookingProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBar } from "@/components/Buttons";
import { Analytics } from "@/components/Analytics";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  icons: {
    icon: { url: "/images/logo/quartier-nagold-logo.png", type: "image/png" },
    apple: "/images/logo/quartier-nagold-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0D2340",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const analytics = trackingIsEnabled() ? siteConfig.analytics : {};
  return (
    <html lang="de">
      <body>
        <JsonLd data={lodgingBusinessSchema()} />
        <JsonLd data={organizationSchema()} />
        <BookingProvider analytics={analytics}>
          <a href="#inhalt" className="skip-link">
            Zum Inhalt springen
          </a>
          <Header />
          <main id="inhalt">{children}</main>
          <Footer />
          <MobileBar />
        </BookingProvider>
        <Analytics />
      </body>
    </html>
  );
}
