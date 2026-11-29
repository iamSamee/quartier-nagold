import { siteConfig, legalConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { formatRepresentatives, hasEmail, hasPhone, hasRegisterEntry, hasRepresentatives, hasVatId, mailtoHref, phoneLabel, representativeLabel } from "@/lib/helpers";

export const metadata = pageMetadata({
  title: "Impressum",
  description: "Impressum und Anbieterkennzeichnung gemäß § 5 TMG von Quartier Nagold.",
  path: "/impressum",
});

export default function ImpressumPage() {
  const ba = legalConfig.businessAddress;
  return (
    <article className="section legal-article">
      <div className="container-page max-prose">
        <h1 className="section-title">Impressum</h1>
        <p className="legal-intro">Angaben gemäß § 5 TMG.</p>

        <section className="legal-section">
          <h2>Anbieter</h2>
          <p className="legal-entry">{legalConfig.companyName}</p>
          {hasRepresentatives() && (
            <p className="legal-entry">
              {representativeLabel()}: {formatRepresentatives()}
            </p>
          )}
          <p className="legal-entry">
            {ba.street}
            <br />
            {`${ba.postalCode} ${ba.city}`}
            <br />
            {ba.country}
          </p>
        </section>

        <section className="legal-section">
          <h2>Kontakt</h2>
          {hasPhone() && <p className="legal-entry">Telefon: {phoneLabel()}</p>}
          {hasEmail() && (
            <p className="legal-entry">
              E-Mail:{" "}
              <a href={mailtoHref()} className="link-underline">
                {siteConfig.email}
              </a>
            </p>
          )}
        </section>

        {hasRegisterEntry() && (
          <section className="legal-section">
            <h2>Registereintrag</h2>
            <p className="legal-entry">Registergericht: {legalConfig.registerCourt}</p>
            <p className="legal-entry">Registernummer: {legalConfig.registerNumber}</p>
          </section>
        )}

        {hasVatId() && (
          <section className="legal-section">
            <h2>Umsatzsteuer-Identifikationsnummer</h2>
            <p className="legal-entry">Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz: {legalConfig.vatId}</p>
          </section>
        )}

        <section className="legal-section">
          <h2>Inhaltlich verantwortlich</h2>
          <p className="legal-entry">Inhaltlich verantwortlich gemäß § 18 Abs. 2 MStV:</p>
          {legalConfig.contentResponsible.trim() !== "" ? (
            <p className="legal-entry">{legalConfig.contentResponsible}</p>
          ) : hasRepresentatives() ? (
            <p className="legal-entry">
              {formatRepresentatives()}
              <br />
              {legalConfig.companyName}
              <br />
              {ba.street}, {`${ba.postalCode} ${ba.city}`}
            </p>
          ) : (
            <p className="legal-placeholder">
              {legalConfig.companyName}, {ba.street}, {`${ba.postalCode} ${ba.city}`}
            </p>
          )}
        </section>

        <section className="legal-section">
          <h2>EU-Streitschlichtung</h2>
          <p>
            Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
            <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noopener noreferrer" className="link-underline">
              https://ec.europa.eu/consumers/odr/
            </a>
            . Unsere E-Mail-Adresse finden Sie oben im Impressum.
          </p>
        </section>

        <section className="legal-section">
          <h2>Verbraucherstreitbeilegung / Universalschlichtungsstelle</h2>
          <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        </section>
      </div>
    </article>
  );
}
