import Hero from "@/components/home/Hero";
import ShowroomBento from "@/components/home/ShowroomBento";
import ShowroomProducts from "@/components/home/ShowroomProducts";
import ShowroomFaq from "@/components/home/ShowroomFaq";
import ShowroomTrustStrip from "@/components/home/ShowroomTrustStrip";
import ShowroomRevealInitializer from "@/components/home/ShowroomRevealInitializer";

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
    <div className="showroom-page">
      <Hero />
      <ShowroomTrustStrip />
      <ShowroomBento />
      <ShowroomProducts />
      <ShowroomFaq items={faqItems} />
      <ShowroomRevealInitializer />
      {renderJsonLd(faqPageSchema(faqItems))}
    </div>
  );
}
