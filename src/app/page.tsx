import Hero from "@/components/home/Hero";
import ShowroomTrustStrip from "@/components/home/ShowroomTrustStrip";
import ShowroomDetailStrip from "@/components/home/ShowroomDetailStrip";
import ShowroomBeforeAfter from "@/components/home/ShowroomBeforeAfter";
import ShowroomConfiguratorBanner from "@/components/home/ShowroomConfiguratorBanner";
import ShowroomProcess from "@/components/home/ShowroomProcess";
import ShowroomProducts from "@/components/home/ShowroomProducts";
import ShowroomGallery from "@/components/home/ShowroomGallery";
import ShowroomFaq from "@/components/home/ShowroomFaq";
import ShowroomFinalCTA from "@/components/home/ShowroomFinalCTA";

import {
  getFaqs,
  getStoreSettingsCompat,
  interpolateCmsText,
} from "@/lib/cms-home";
import { faqPageSchema, renderJsonLd } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [settings, { items: faqs }] = await Promise.all([
    getStoreSettingsCompat(),
    getFaqs(),
  ]);

  const tokens = {
    freeShippingThreshold: settings.freeShippingThreshold,
    estimatedDispatch: settings.estimatedDispatch,
  };

  const faqItems = faqs.map((f) => ({
    q: f.question,
    a: interpolateCmsText(f.answer, tokens),
  }));

  return (
    <>
      <Hero />
      <ShowroomTrustStrip />
      <ShowroomDetailStrip />
      <ShowroomBeforeAfter />
      <ShowroomConfiguratorBanner />
      <ShowroomProcess />
      <ShowroomProducts />
      <ShowroomGallery />
      <ShowroomFaq items={faqItems} />
      <ShowroomFinalCTA />
      {renderJsonLd(faqPageSchema(faqItems))}
    </>
  );
}
