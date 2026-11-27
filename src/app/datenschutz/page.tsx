import { cacheLife } from "next/cache";
import { siteConfig, legalConfig } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import {
  formatRepresentatives,
  hasDpo,
  hasEmail,
  hasHostingProvider,
  hasMailboxProvider,
  hasMap,
  hasOwnVideo,
  hasPhone,
  hasRepresentatives,
  hasVideo,
  mailtoHref,
  mapLoadsAutomatically,
  phoneLabel,
  representativeLabel,
  trackingIsEnabled,
} from "@/lib/helpers";

export const metadata = pageMetadata({
  title: "Datenschutzerklärung",
  description: "Datenschutzerklärung von Quartier Nagold gemäß DSGVO.",
  path: "/datenschutz",
});

async function StandDate() {
  "use cache";
  cacheLife("days");
  const d = new Date();
  return <>{`${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`}</>;
}

const GooglePrivacyLink = () => (
  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="link-underline">
    Datenschutzerklärung von Google
  </a>
);

export default function DatenschutzPage() {
  const ba = legalConfig.businessAddress;
  return (
    <article className="section legal-article">
      <div className="container-page max-prose">
        <h1 className="section-title">Datenschutzerklärung</h1>
        <p className="legal-intro">
          Wir freuen uns über Ihr Interesse an {siteConfig.name}. Der Schutz Ihrer personenbezogenen Daten ist uns wichtig. Nachfolgend informieren wir Sie gemäß
          Art. 13 und 14 DSGVO über die Verarbeitung Ihrer Daten beim Besuch dieser Website.
        </p>

        <section className="legal-section">
          <h2>1. Verantwortlicher</h2>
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

        <section className="legal-section">
          <h2>2. Allgemeines zur Datenverarbeitung</h2>
          <p>
            Wir verarbeiten personenbezogene Daten unserer Nutzer grundsätzlich nur, soweit dies zur Bereitstellung einer funktionsfähigen Website sowie unserer
            Inhalte und Leistungen erforderlich ist. Die Verarbeitung personenbezogener Daten unserer Nutzer erfolgt regelmäßig nur nach Einwilligung des Nutzers
            oder auf Grundlage einer gesetzlichen Erlaubnis (insbesondere Art. 6 Abs. 1 lit. b und lit. f DSGVO).
          </p>
        </section>

        <section className="legal-section">
          <h2>3. Hosting</h2>
          {hasHostingProvider() ? (
            <p>
              Diese Website wird bei folgendem Anbieter gehostet: {legalConfig.hostingProvider}. Der Hosting-Anbieter verarbeitet in unserem Auftrag u. a.
              Server-Log-Dateien und die auf dieser Website eingegebenen Daten.{" "}
              {legalConfig.hostingInEu ? "Die Datenverarbeitung findet innerhalb der Europäischen Union statt." : ""}
            </p>
          ) : (
            <p className="legal-placeholder">Angaben zum Hosting-Anbieter werden ergänzt, sobald der Webhosting-Vertrag abgeschlossen ist.</p>
          )}
        </section>

        <section className="legal-section">
          <h2>4. Bereitstellung der Website und Erstellung von Server-Log-Dateien</h2>
          <p>
            Bei jedem Aufruf dieser Website erfasst unser System automatisiert Daten und Informationen vom Computersystem des aufrufenden Rechners
            (Server-Log-Dateien). Dabei werden folgende Daten erhoben: IP-Adresse, Datum und Uhrzeit der Anfrage, Inhalt der Anforderung, verwendeter Browser und
            Betriebssystem sowie die zuvor besuchte Seite (Referrer). Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der technisch
            fehlerfreien Darstellung und Optimierung der Website). Diese Daten werden nach {legalConfig.logRetention} automatisiert gelöscht, sofern keine
            gesetzliche Aufbewahrungspflicht besteht.
          </p>
        </section>

        <section className="legal-section">
          <h2>5. Anfrageformular</h2>
          <p>
            Wenn Sie über das Anfrageformular Kontakt mit uns aufnehmen, verarbeiten wir die von Ihnen angegebenen Daten (Vorname, Nachname, Firma, Telefonnummer,
            E-Mail-Adresse, Nachricht sowie gewünschter Zeitraum, Personenzahl und Anzahl der Quartiere) zur Bearbeitung Ihrer Anfrage sowie für den Fall, dass sich
            Anschlussfragen ergeben. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen bzw. Vertragserfüllung). Ein in das Formular
            eingebautes, für Sie nicht sichtbares Feld dient ausschließlich der automatisierten Erkennung von Spam-Zusendungen (Honeypot) und wird nicht ausgewertet,
            wenn es leer bleibt. Ihre Daten aus dem Anfrageformular werden {legalConfig.inquiryRetention} nach Bearbeitung Ihrer Anfrage gelöscht, sofern kein
            Vertrag zustande kommt und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
          </p>
        </section>

        {hasMailboxProvider() && (
          <section className="legal-section">
            <h2>6. E-Mail-Kommunikation</h2>
            <p>
              Für den Empfang und Versand von E-Mails nutzen wir das Postfach folgenden Anbieters: {legalConfig.mailboxProvider}.{" "}
              {legalConfig.mailboxProviderInEu ? "Die Datenverarbeitung findet innerhalb der Europäischen Union statt." : ""}
            </p>
          </section>
        )}

        <section className="legal-section">
          <h2>7. Cookies und lokale Speicherung</h2>
          <p>
            Diese Website verwendet keine Cookies zu Tracking- oder Marketingzwecken. Angaben, die Sie im Verfügbarkeitsformular machen (z. B. Reisezeitraum,
            Personenzahl), werden ausschließlich lokal in Ihrem Browser zwischengespeichert (sessionStorage), damit sie beim Wechsel zwischen Formularen auf dieser
            Website nicht erneut eingegeben werden müssen. Diese Daten verlassen Ihr Gerät nicht und werden beim Schließen des Browser-Tabs automatisch gelöscht.
          </p>
          <p>
            Die auf dieser Website verwendete Schriftart (Archivo) ist lokal auf unserem Server eingebunden. Es findet dabei keine Verbindung zu Google Fonts oder
            anderen externen Schriftart-Servern statt, sodass insoweit keine Daten an Dritte übertragen werden.
          </p>
        </section>

        {hasMap() && (
          <section className="legal-section">
            <h2>8. Google Maps</h2>
            {mapLoadsAutomatically() ? (
              <p>
                Auf dieser Website ist eine Karte des Dienstes Google Maps (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) eingebunden. Beim
                Aufruf der entsprechenden Seite wird eine Verbindung zu Servern von Google hergestellt, wobei auch Ihre IP-Adresse übertragen werden kann.
                Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer ansprechenden Darstellung unseres Standorts). Weitere Informationen
                finden Sie in der <GooglePrivacyLink />.
              </p>
            ) : (
              <p>
                Auf dieser Website kann eine Karte des Dienstes Google Maps (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) eingeblendet
                werden. Die Karte wird erst geladen, nachdem Sie aktiv auf den entsprechenden Button geklickt haben. Erst dann wird eine Verbindung zu Servern von
                Google hergestellt und Ihre IP-Adresse an Google übertragen. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie durch den
                Klick erteilen. Weitere Informationen finden Sie in der <GooglePrivacyLink />.
              </p>
            )}
          </section>
        )}

        {hasVideo() && (
          <section className="legal-section">
            <h2>9. Video-Einbindung</h2>
            {hasOwnVideo() ? (
              <p>
                Das auf dieser Website eingebundene Video wird von unserem eigenen Server ausgeliefert und erst nach einem Klick auf den Abspiel-Button geladen. Es
                findet dabei keine Verbindung zu Servern Dritter statt. Ist das Video an einer Stelle doppelt zu sehen (z. B. auf größeren Bildschirmen zusätzlich
                daneben), handelt es sich um dieselbe eigene Videodatei – nicht um eine zweite, externe Quelle.
              </p>
            ) : (
              <p>
                Auf dieser Website ist ein Video des Anbieters YouTube (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) eingebunden. Das Video
                wird erst nach einem Klick auf den Abspiel-Button geladen (erweiterter Datenschutzmodus). Erst dann wird eine Verbindung zu Servern von YouTube/Google
                hergestellt und Daten – ggf. einschließlich Ihrer IP-Adresse – übertragen. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die
                Sie durch den Klick erteilen. Weitere Informationen finden Sie in der <GooglePrivacyLink />.
              </p>
            )}
          </section>
        )}

        <section className="legal-section">
          <h2>10. Analyse- und Marketing-Tools</h2>
          {trackingIsEnabled() ? (
            <p>
              Wir setzen auf dieser Website Analyse- bzw. Marketing-Tools ein, um unser Angebot zu verbessern und auf Basis Ihrer Einwilligung Werbemaßnahmen
              auszuwerten. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).
            </p>
          ) : (
            <p>Wir setzen derzeit keine Analyse-, Tracking- oder Marketing-Tools (z. B. Google Analytics, Google Ads, Meta-Pixel) auf dieser Website ein.</p>
          )}
        </section>

        <section className="legal-section">
          <h2>11. Ihre Rechte</h2>
          <p>
            Ihnen stehen gegenüber uns hinsichtlich Ihrer personenbezogenen Daten folgende Rechte zu: Recht auf Auskunft (Art. 15 DSGVO), Recht auf Berichtigung
            (Art. 16 DSGVO), Recht auf Löschung (Art. 17 DSGVO), Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO), Recht auf Datenübertragbarkeit (Art. 20
            DSGVO), Recht auf Widerspruch gegen die Verarbeitung (Art. 21 DSGVO) sowie das Recht, eine erteilte Einwilligung jederzeit mit Wirkung für die Zukunft zu
            widerrufen (Art. 7 Abs. 3 DSGVO).
          </p>
        </section>

        <section className="legal-section">
          <h2>12. Beschwerderecht bei einer Aufsichtsbehörde</h2>
          <p>
            Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde über die Verarbeitung Ihrer personenbezogenen Daten durch uns zu beschweren. Zuständig
            ist: {legalConfig.supervisoryAuthority}.
          </p>
        </section>

        {hasDpo() && (
          <section className="legal-section">
            <h2>13. Datenschutzbeauftragter</h2>
            <p>{legalConfig.dataProtectionOfficer}</p>
          </section>
        )}

        <p className="legal-notice">
          Stand dieser Datenschutzerklärung: <StandDate />.
        </p>
      </div>
    </article>
  );
}
