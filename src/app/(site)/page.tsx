/** Startseite */
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { faqSchema } from "@/lib/helpers";
import { getCms } from "@/cms/store";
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

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getCms();
  return pageMetadata({ title: t("seo.home.title"), absoluteTitle: true, description: t("seo.home.description"), path: "/" });
}

export default async function HomePage() {
  const { faq } = await getCms();
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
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
