# Quartier Nagold – Next.js

Next.js-Version (App Router, TypeScript) der Website Quartier Nagold. Inhalte,
Texte, Preise, Rechtsangaben, Design und Funktionen entsprechen 1:1 der
PHP-Version.

## Start

```bash
npm install
cp .env.example .env.local   # SMTP-Passwort eintragen
npm run dev                  # http://localhost:3000
npm run build && npm start   # Produktion
```

Benötigt Node.js 20.9+.

## Was wo gepflegt wird

| Datei | Inhalt |
| --- | --- |
| `src/config/site.ts` | **Zentrale Konfiguration**: Kontakt, Adresse, Preise, Quartiere, Galerie, FAQ, Landingpages, Rechtsangaben |
| `.env.local` | SMTP-Zugangsdaten, `SITE_URL`, Tracking-IDs (siehe `.env.example`) |
| `src/app/globals.css` | komplettes Design (unverändert aus der PHP-Version) |
| `public/` | Bilder, Video, Schriften |

Leere Felder blenden das zugehörige Element aus (z. B. keine WhatsApp-Nummer → kein WhatsApp-Button).

## Struktur

```
src/app/page.tsx                 Startseite
src/app/(landing)/*/page.tsx     6 SEO-Landingpages
src/app/impressum, datenschutz   Rechtsseiten
src/app/not-found.tsx            404
src/app/sitemap.ts, robots.ts    /sitemap.xml, /robots.txt
src/app/api/anfrage/route.ts     Anfrageformular (POST, JSON)
src/components/                  Seitenbausteine
src/lib/booking.ts               Validierung (Client + Server identisch), Datum, WhatsApp
src/lib/helpers.ts               Preise, Rechtliches, Schema.org
```

## Anfrageformular

`POST /api/anfrage`: Honeypot → Rate-Limit (5 je IP / 10 Min., In-Memory) →
Validierung → Backup-Log in `data/inquiries.log` → Versand per SMTP (nodemailer).
Schlägt der Versand fehl, ist die Anfrage trotzdem im Log gesichert.
Sind `BOOKING_INTAKE_URL` und `BOOKING_INTAKE_KEY` gesetzt, wird jede Anfrage
zusätzlich in der Buchungsverwaltung (separate App) als „Anfrage“ angelegt;
ist sie nicht erreichbar, wird das nur geloggt.
`data/` ist per `.gitignore` ausgeschlossen (personenbezogene Daten).

## Unterschiede zur PHP-Version

- Benötigt einen Node.js-Server (z. B. Vercel oder Node-Hosting) – kein reines Shared Hosting.
- SMTP-Zugangsdaten stehen in `.env.local` statt im Quellcode.
- Sicherheits-Header und Weiterleitungen der `.htaccess` stehen in `next.config.ts`;
  alte `.php`-URLs werden per 301 auf die sauberen URLs umgeleitet.
- HTTPS-Erzwingung übernimmt der Hosting-Anbieter.
