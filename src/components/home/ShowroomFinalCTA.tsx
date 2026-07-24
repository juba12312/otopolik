"use client";

import Link from "next/link";
import { useStoreSettings } from "@/context/settings-context";
import { buildWhatsAppLink } from "@/lib/whatsapp";

export default function ShowroomFinalCTA() {
  const settings = useStoreSettings();
  const whatsappHref = buildWhatsAppLink(
    settings.whatsappNumber,
    "Merhaba, oto paspası siparişi vermek istiyorum."
  );

  return (
    <section className="relative overflow-hidden py-28 text-center sm:py-36">
      {/* EVA dokusu + alttan kırmızı parıltı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 100%, rgba(237,27,36,0.22), transparent 70%), url('/media/eva-texture.jpg') center / 480px repeat",
          opacity: 0.9,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #000 0%, rgba(5,5,5,0.72) 50%, rgba(5,5,5,0.55) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
        <h2 className="mx-auto max-w-[20ch] font-heading text-[clamp(2.6rem,5.5vw,5rem)] font-bold leading-[1.02] tracking-[-0.045em] text-white">
          ARACIN HAZIR. PASPASINI SEN TASARLA.
        </h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-white/60">
          Aracına özel üretim EVA paspaslar OTOPOLİK kalitesiyle.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            className="btn-press btn-red-rich inline-flex items-center justify-center gap-2.5 rounded-full px-11 py-[19px] text-[13px] font-bold uppercase tracking-[0.09em] text-white"
            href="/olusturucu"
          >
            ARACIMI SEÇİYORUM →
          </Link>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center justify-center gap-2.5 rounded-full border border-white/15 px-11 py-[19px] text-[13px] font-bold uppercase tracking-[0.09em] text-white transition-colors hover:border-white/35 hover:bg-white/5"
          >
            WHATSAPP&apos;TAN SİPARİŞ VER
          </a>
        </div>
      </div>
    </section>
  );
}
