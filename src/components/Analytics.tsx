/**
 * Tracking-Einbindung. Lädt ausschließlich, wofür tatsächlich eine ID gesetzt ist
 * (Umgebungsvariablen GA_MEASUREMENT_ID, GTM_ID, GOOGLE_ADS_ID, META_PIXEL_ID).
 * Ohne IDs wird hier nichts ausgegeben - kein Skript, kein Cookie.
 *
 * Zusätzlich: der fest eingebaute Google-Ads-Tag (AW-18395004094), der in der
 * PHP-Version direkt im <head> stand.
 */
import Script from "next/script";
import { siteConfig } from "@/config/site";

const HARDCODED_ADS_TAG = "AW-18395004094";

export function Analytics() {
  const a = siteConfig.analytics;
  const gtagId = a.gaMeasurementId || a.googleAdsId;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${HARDCODED_ADS_TAG}`} strategy="afterInteractive" />
      <Script id="gtag-ads-hardcoded" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${HARDCODED_ADS_TAG}');`}
      </Script>

      {a.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer',${JSON.stringify(a.gtmId)});`}
        </Script>
      )}

      {gtagId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gtagId)}`} strategy="afterInteractive" />
          <Script id="gtag-config" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
${a.gaMeasurementId ? `gtag('config', ${JSON.stringify(a.gaMeasurementId)});` : ""}
${a.googleAdsId ? `gtag('config', ${JSON.stringify(a.googleAdsId)});` : ""}`}
          </Script>
        </>
      )}

      {a.metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', ${JSON.stringify(a.metaPixelId)});fbq('track', 'PageView');`}
        </Script>
      )}
    </>
  );
}
