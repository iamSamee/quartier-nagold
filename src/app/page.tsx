/** Startseite */
import { pageMetadata } from "@/lib/metadata";
import { faqSchema } from "@/lib/helpers";
import { JsonLd } from "@/components/JsonLd";
import { BookingForm } from "@/components/BookingForm";
import {
  Benefits,
  CompanyBooking,
  FaqSection,
  FinalCta,
  GallerySection,
  Hero,
  LocationSection,
  LongStaySection,
  ReviewsSection,
  RoomSection,
  VideoSection,
} from "@/components/Sections";

export const metadata = pageMetadata({
  title: "Monteurszimmer & Mitarbeiterunterkunft in Nagold",
  absoluteTitle: true,
  description:
    "Voll ausgestattete Monteurszimmer und Mitarbeiterunterkünfte in Nagold: eigene Küche, eigenes Bad, kostenloses WLAN, Bahnhof 350 m. Jetzt Verfügbarkeit und Preis anfragen.",
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={faqSchema()} />
      <Hero />
      <VideoSection source="video-startseite" />
      <Benefits />
      <RoomSection />
      <CompanyBooking />
      <LongStaySection />
      <LocationSection />
      <GallerySection />
      <ReviewsSection />
      <FaqSection />
      <BookingForm />
      <FinalCta />
    </>
  );
}
