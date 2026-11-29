/** Gemeinsamer Inhalt aller SEO-Landingpages. */
import type { Metadata } from "next";
import { getLandingPage, type LandingPage } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
import { getCms } from "@/cms/store";
import { breadcrumbSchema, faqSchema } from "@/lib/helpers";
import { JsonLd } from "./JsonLd";
import { PresetInquiryType } from "./BookingProvider";
import { BookingForm } from "./BookingForm";
import { Benefits, CompanyBooking, FaqSection, FinalCta, GallerySection, LandingHero, LocationSection, LongStaySection, RoomSection } from "./Sections";

function requirePage(slug: string): LandingPage {
  const page = getLandingPage(slug);
  if (!page) throw new Error(`Landingpage "${slug}" fehlt in src/config/site.ts`);
  return page;
}

export function landingMetadata(slug: string): Metadata {
  const page = requirePage(slug);
  return pageMetadata({ title: page.title, absoluteTitle: true, description: page.description, path: `/${page.slug}` });
}

export async function LandingPageContent({ slug }: { slug: string }) {
  const page = requirePage(slug);
  const { faq } = await getCms();
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Startseite", path: "/" },
          { name: page.label, path: `/${page.slug}` },
        ])}
      />
      <JsonLd data={faqSchema(faq)} />
      <PresetInquiryType inquiryType={page.inquiryType} source={`landing-${page.slug}`} />
      <LandingHero page={page} />
      <Benefits />
      <RoomSection />
      {page.inquiryType === "company" && <CompanyBooking />}
      {page.inquiryType === "longstay" && <LongStaySection />}
      <LocationSection />
      <GallerySection />
      <FaqSection />
      <BookingForm />
      <FinalCta />
    </>
  );
}
