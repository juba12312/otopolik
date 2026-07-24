import { ArrowRightIcon } from "lucide-react";

import HeroMedia from "@/components/home/HeroMedia";
import HeroVehicleSelector from "@/components/home/HeroVehicleSelector";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-black text-white">
      {/* Görsel hero — dönen koyu arka plan */}
      <div className="relative min-h-[78vh] w-full">
        <HeroMedia />

        {/* Okunabilirlik için koyu katmanlar */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_25%,transparent_0%,rgba(0,0,0,0.55)_100%)]"
        />

        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-[1488px] flex-col items-center justify-center px-5 py-24 text-center sm:px-8 lg:px-12">
          <span className="section-kicker">Aracına özel EVA paspas</span>
          <h1 className="mt-6 max-w-[15ch] font-heading text-[clamp(2.6rem,6vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.05em] text-white [text-shadow:0_10px_40px_rgba(0,0,0,0.45)]">
            ARACININ İÇİN KUSURSUZ KESİM
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
            Marka, model ve yılına göre milimetrik hazırlanan EVA paspasını
            kendi renklerinle tasarla.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#arac-secici"
              className="btn-press btn-red-rich inline-flex items-center justify-center gap-2.5 rounded-full px-9 py-4 text-[13px] font-bold uppercase tracking-[0.09em] text-white"
            >
              Aracını Seç
              <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href="#urunler"
              className="btn-press inline-flex items-center justify-center gap-2.5 rounded-full border border-white/20 px-9 py-4 text-[13px] font-bold uppercase tracking-[0.09em] text-white transition-colors hover:border-white/40 hover:bg-white/5"
            >
              Koleksiyonu İncele
            </a>
          </div>
        </div>
      </div>

      {/* Araç seçici çubuğu — tam genişlik, koyu */}
      <div
        id="arac-secici"
        className="scroll-mt-24 border-t border-white/10 bg-black"
      >
        <div className="mx-auto max-w-[1488px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          <div className="mb-6 flex flex-col gap-1">
            <span className="spec-value text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--red-hot)]">
              Aracını seç
            </span>
            <p className="text-sm text-white/55">
              Marka, model ve yılını seç; tasarımcıda devam et.
            </p>
          </div>
          <HeroVehicleSelector />
        </div>
      </div>
    </section>
  );
}
