import type { Metadata } from "next";
import MatConfigurator from "@/components/configurator/MatConfigurator";
import { ConfiguratorAssistantProvider } from "@/components/configurator/ConfiguratorAssistantProvider";
import { getContentPage } from "@/lib/cms";
import { isCustomerAiUiEnabled } from "@/lib/storefront-flags";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getContentPage("olusturucu");
  return {
    title: page?.metaTitle ?? "Online Paspas Oluşturucu",
    description: page?.metaDescription,
  };
}

export default async function ConfiguratorPage({
  searchParams,
}: {
  searchParams: Promise<{
    marka?: string;
    model?: string;
    yil?: string;
    kasa?: string;
    taban?: string;
    kenar?: string;
    logo?: string;
  }>;
}) {
  const {
    marka = "",
    model = "",
    yil = "",
    kasa = "",
    taban = "",
    kenar = "",
    logo = "",
  } = await searchParams;
  const { page, sections } = await getContentPage("olusturucu");
  const kicker = sections.find((s) => s.sectionKey === "kicker");
  const aiEnabled = isCustomerAiUiEnabled();
  const ConfiguratorChat = aiEnabled
    ? (await import("@/components/configurator/ConfiguratorChat")).default
    : null;

  return (
    <div className="min-h-screen text-foreground">
      <div className="mx-auto max-w-[1488px] px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-24 lg:px-12">
        <div className="mb-7 grid items-end gap-4 border-b border-white/10 pb-7 sm:mb-8 sm:pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,.58fr)]">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#e3262e]">
              {kicker?.title ?? "Online paspas oluşturucu"}
            </span>
            <h1 className="mt-3 max-w-[20ch] font-heading text-[clamp(2.55rem,4.4vw,4.15rem)] font-bold leading-[0.98] tracking-[-0.05em] text-white">
              {page?.title ?? "Kendi paspasını tasarla"}
            </h1>
          </div>
          <p className="max-w-xl text-sm leading-6 text-white/60 sm:text-base sm:leading-7 lg:justify-self-end">
            {page?.description ??
              "Aracınızı seçin, taban ve kenar rengini belirleyin, topuk pedi ve bagaj paspası ekleyin."}
          </p>
        </div>

        <ConfiguratorAssistantProvider
          initialConfiguration={{
            brand: marka,
            model,
            year: yil,
            bodyOrChassis: kasa,
          }}
          initialFloor={taban}
          initialEdge={kenar}
          initialLogoCount={Number(logo)}
        >
          {ConfiguratorChat ? <ConfiguratorChat /> : null}
          <MatConfigurator aiEnabled={aiEnabled} heroHandoff={Boolean(marka)} />
        </ConfiguratorAssistantProvider>
      </div>
    </div>
  );
}
