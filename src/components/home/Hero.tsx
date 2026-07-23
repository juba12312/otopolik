import HeroMedia from "@/components/home/HeroMedia";
import HeroVehicleSelector from "@/components/home/HeroVehicleSelector";

export default function Hero() {
  return (
    <section className="bg-[#f5f4ef] pb-10 pt-24 text-[#111214] sm:pb-14 sm:pt-28 lg:pb-16 lg:pt-32">
      <div className="mx-auto grid max-w-[1488px] items-center gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(420px,.92fr)] lg:gap-14 lg:px-12">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e3262e]">
            Aracına özel EVA paspas
          </p>
          <h1 className="mt-6 max-w-none font-heading text-[2.8rem] font-bold leading-[0.98] tracking-[-0.055em] text-[#111214] sm:text-[clamp(3rem,4.75vw,4.75rem)] lg:max-w-[12ch]">
            Aracını seç, renklerini belirle, siparişini hazırla.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-black/58 sm:text-lg">
            Aracının marka, model ve yılına göre hazırlanan EVA paspasını
            kendi renklerinle tasarla.
          </p>

          <HeroVehicleSelector />
        </div>

        <div className="relative order-first aspect-[16/10] w-full min-w-0 overflow-hidden rounded-2xl bg-black shadow-[0_24px_70px_rgba(24,22,18,0.14)] lg:order-none lg:mt-16 lg:max-w-[560px] lg:self-start lg:justify-self-end">
          <HeroMedia />
        </div>
      </div>
    </section>
  );
}
