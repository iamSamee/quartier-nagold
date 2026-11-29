import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { PhoneButton } from "@/components/Buttons";
import { SiteShell } from "@/components/SiteShell";

export const metadata = pageMetadata({
  title: "Seite nicht gefunden",
  description: "Diese Seite konnte nicht gefunden werden.",
  path: "/404",
  noIndex: true,
});

export default function NotFound() {
  return (
    <SiteShell>
    <section className="section">
      <div className="container-page">
        <div className="not-found-box">
          <h1 className="section-title">Seite nicht gefunden</h1>
          <p className="lead max-prose" style={{ marginInline: "auto", marginTop: ".75rem" }}>
            Die aufgerufene Seite existiert nicht oder wurde verschoben.
          </p>
          <div className="not-found-actions">
            <Link href="/" className="btn btn-primary btn-auto-sm">
              Zur Startseite
            </Link>
            <PhoneButton source="404" />
          </div>
        </div>
      </div>
    </section>
    </SiteShell>
  );
}
