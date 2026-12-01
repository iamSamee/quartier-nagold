/** Footer mit Kontaktdaten, Navigation und Rechtsseiten. */
import Link from "next/link";
import { cacheLife } from "next/cache";
import { siteConfig, landingPages } from "@/config/site";
import { formatAddress, hasAddress, hasEmail, hasGallery, hasPhone } from "@/lib/helpers";
import { hasWhatsapp } from "@/lib/booking";
import { getCms } from "@/cms/store";
import { EmailLink, PhoneLink, WhatsAppButton } from "./Buttons";

const footerNav = [
  { label: "Unterkunft", href: "/#unterkunft" },
  ...(hasGallery() ? [{ label: "Bilder", href: "/#bilder" }] : []),
  { label: "Lage", href: "/#lage" },
  { label: "Für Firmen", href: "/#firmen" },
  { label: "Langzeitaufenthalt", href: "/#langzeit" },
  { label: "FAQ", href: "/#faq" },
  { label: "Anfrage", href: "/#anfrage" },
];

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export async function Footer() {
  const { t, img } = await getCms();
  const logo = img(siteConfig.logo);
  return (
    <footer className="site-footer">
      <div className="container-page">
        <div className="footer-grid">
          <div className="footer-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="logo-img-footer" data-cms-img={siteConfig.logo} />
            <p className="brand-name">{siteConfig.name}</p>
            <p className="tagline" data-cms="footer.tagline">
              {t("footer.tagline")}
            </p>

            <address className="footer-address">
              {hasAddress() ? formatAddress() : <span>Adresse folgt – bitte in der Konfiguration ergänzen</span>}
            </address>

            <div className="footer-contact">
              <PhoneLink className="text-white" source="footer" />
              {hasEmail() && (
                <p>
                  <EmailLink source="footer" />
                </p>
              )}
              {siteConfig.googleReviewUrl && (
                <p>
                  <a href={siteConfig.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="footer-review-link">
                    <span aria-hidden="true">★</span> Bewertung auf Google schreiben
                  </a>
                </p>
              )}
            </div>

            {hasWhatsapp() && (
              <div style={{ marginTop: "1.25rem" }}>
                <WhatsAppButton source="footer" />
              </div>
            )}
            {!hasPhone() && !hasEmail() && !hasWhatsapp() && (
              <p style={{ marginTop: "1rem", fontSize: ".875rem", color: "var(--navy-300)" }}>
                Kontaktdaten werden in <code>src/config/site.ts</code> hinterlegt.
              </p>
            )}
          </div>

          <nav aria-label="Footer-Navigation" className="footer-nav">
            <h2>Navigation</h2>
            <ul>
              {footerNav.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Unterkünfte in Nagold" className="footer-nav">
            <h2>Unterkünfte in Nagold</h2>
            <ul>
              {landingPages.map((page) => (
                <li key={page.slug}>
                  <Link href={`/${page.slug}`}>{page.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            &copy; <CurrentYear /> {siteConfig.legalName || siteConfig.name}
          </p>
          <ul className="footer-legal-links">
            <li>
              <Link href="/impressum">Impressum</Link>
            </li>
            <li>
              <Link href="/datenschutz">Datenschutz</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
