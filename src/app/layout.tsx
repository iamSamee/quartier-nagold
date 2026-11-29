import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { fontVariables } from "@/cms/fonts";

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

/** Minimaler Rahmen. Website: app/(site)/layout.tsx · Editor: app/admin/layout.tsx */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
