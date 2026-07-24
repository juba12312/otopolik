"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import VehicleSelector from "./VehicleSelector";
import ColorPicker from "./ColorPicker";
import ExtrasSelector from "./ExtrasSelector";
import ConfigSummary from "./ConfigSummary";
import { useCart } from "@/context/cart-context";
import { MAT_PRICING } from "@/lib/mat-pricing";
import { EDGE_COLORS, FLOOR_COLORS } from "@/lib/mat-colors";
import {
  getMatPreview,
  MAT_PREVIEW_IMAGES,
} from "@/lib/configurator-cart-item";
import {
  BadgeCheckIcon,
  PaletteIcon,
  PlayIcon,
  RulerIcon,
} from "lucide-react";
import { CONFIGURATOR_GALLERY_ITEMS } from "@/lib/gallery-featured";
import GalleryLightbox from "@/components/GalleryLightbox";
import { formatPrice } from "@/lib/format";
import FlatMatPreview from "./FlatMatPreview";
import HeroHandoffBand from "./HeroHandoffBand";
import { useConfiguratorAssistant } from "./ConfiguratorAssistantProvider";

// Select a stable mix of 12 items for the configurator sidebar to show real applications
type Props = {
  aiEnabled?: boolean;
  heroHandoff?: boolean;
};

export default function MatConfigurator({
  aiEnabled = false,
  heroHandoff = false,
}: Props) {
  const { addItem } = useCart();
  const {
    vehicle,
    setVehicle,
    floor,
    edge,
    heelPad,
    setHeelPad,
    trunkMat,
    setTrunkMat,
    quality,
    setQuality,
    logoCount,
    setLogoCount,
    bagSize,
    setBagSize,
    vehicleComplete,
    vehicleLabel,
    totalPrice,
    selectFloor,
    selectEdge,
    buildCartItem,
  } = useConfiguratorAssistant();
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState<"flat" | "cabin">("flat");
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [extrasExpanded, setExtrasExpanded] = useState(false);
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3 | 4>(1);
  const skipInitialStepScroll = useRef(true);

  useEffect(() => {
    if (skipInitialStepScroll.current) {
      skipInitialStepScroll.current = false;
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }, [mobileStep]);

  const showHeroHandoffBand = heroHandoff && !vehicleComplete;

  const previewKey = `${floor.name}|${edge.name}`;
  const preview = getMatPreview(floor, edge);
  const hasExactPreview = previewKey in MAT_PREVIEW_IMAGES;

  const configSummary = [
    quality === "yerli" ? "Yerli Premium" : "İthal Kalite",
    `${floor.name} taban`,
    `${edge.name} kenar`,
    heelPad ? "Topuk pedi" : null,
    trunkMat ? "Bagaj paspası" : null,
    logoCount > 0 ? `${logoCount} Adet Logo` : null,
    bagSize !== "none" ? `${bagSize} Çanta` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const canAdd = vehicleComplete;

  function handleAddToCart() {
    if (!vehicleComplete) {
      setShowValidationErrors(true);
      const brandBtn = document.getElementById("configurator-vehicle-brand");
      if (brandBtn) {
        brandBtn.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    const item = buildCartItem();
    if (item) addItem(item);
  }

  function handleMobilePrimary() {
    if (mobileStep === 1) {
      if (!vehicleComplete) {
        handleAddToCart();
        return;
      }
      setMobileStep(2);
      return;
    }
    if (mobileStep === 2) {
      setMobileStep(3);
      return;
    }
    if (mobileStep === 3) {
      setMobileStep(4);
      setExtrasExpanded(true);
      return;
    }
    handleAddToCart();
  }

  const mobilePrimaryLabel =
    mobileStep === 1
      ? vehicleComplete
        ? "Kaliteye geç"
        : "Önce aracını seç"
      : mobileStep === 2
        ? "Renklere geç"
        : mobileStep === 3
          ? "Ekstralara geç"
          : "Sepete ekle";

  return (
    <div className="pb-28 lg:pb-0">
      <nav
        aria-label="Tasarım adımları"
        className="mb-6 grid grid-cols-4 gap-2 lg:hidden"
      >
        {[
          [1, "Araç"],
          [2, "Kalite"],
          [3, "Renk"],
          [4, "Özet"],
        ].map(([step, label]) => {
          const stepNumber = step as 1 | 2 | 3 | 4;
          const active = mobileStep === stepNumber;
          const disabled = stepNumber > 1 && !vehicleComplete;
          return (
            <button
              key={step}
              type="button"
              disabled={disabled}
              data-testid={`step-${stepNumber}`}
              onClick={() => setMobileStep(stepNumber)}
              aria-current={active ? "step" : undefined}
              className={`min-h-12 rounded-xl border px-1 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                active
                  ? "border-[#e3262e] bg-[#e3262e] text-white"
                  : "border-white/10 bg-white/[0.03] text-white/55"
              } disabled:cursor-not-allowed disabled:opacity-35`}
            >
              <span className="block text-xs">{String(step).padStart(2, "0")}</span>
              {label}
            </button>
          );
        })}
      </nav>
      <div className="grid min-w-0 max-w-full gap-6 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)] lg:gap-8">
      <div className={`min-w-0 max-w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_14px_40px_rgba(25,23,20,0.045)] sm:p-6 lg:col-start-2 lg:row-start-1 ${mobileStep === 1 ? "block" : "hidden lg:block"}`}>
        {showHeroHandoffBand ? <HeroHandoffBand vehicle={vehicle} /> : null}
        <VehicleSelector
          value={vehicle}
          onChange={setVehicle}
          aiEnabled={aiEnabled}
          showError={showValidationErrors}
        />
      </div>

      {/* Gerçek ürün görünümü */}
      <div className={`min-w-0 max-w-full lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-28 lg:self-start ${mobileStep === 3 ? "block" : "hidden lg:block"}`}>
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_18px_55px_rgba(25,23,20,0.08)]">
          {/* View Mode Toggle Switcher */}
          <div className="absolute right-4 top-4 z-30 flex rounded-full border border-white/5 bg-black/60 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setPreviewMode("cabin")}
              aria-pressed={previewMode === "cabin"}
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                previewMode === "cabin"
                  ? "bg-[var(--brand-red)] text-white shadow-[0_0_15px_rgba(237,27,36,0.5)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Gerçek Uygulama
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("flat")}
              aria-pressed={previewMode === "flat"}
              className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all ${
                previewMode === "flat"
                  ? "bg-[var(--brand-red)] text-white shadow-[0_0_15px_rgba(237,27,36,0.5)]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Renk Önizleme
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${previewMode}-${previewKey}`}
              className="aspect-[4/3.55] overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {previewMode === "cabin" ? (
                <Image
                  src={preview.src}
                  alt={
                    hasExactPreview
                      ? `${floor.name} taban ve ${edge.name} kenarlı EVA paspas seti önizlemesi`
                      : "EVA paspas seti için temsili ürün önizlemesi"
                  }
                  width={640}
                  height={853}
                  className="h-full w-full object-cover"
                  priority
                />
              ) : (
                <FlatMatPreview floor={floor} edge={edge} heelPad={heelPad} />
              )}
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-5 pb-5 pt-16">
            <p className="text-sm font-semibold text-white">
              {hasExactPreview
                ? preview.kind === "digital"
                  ? "Dijital renk önizlemesi"
                  : "Gerçek araç içi uygulama"
                : "Temsili ürün görünümü"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/70">
              {hasExactPreview
                ? `${floor.name} taban · ${edge.name} kenar`
                : `Seçiminiz: ${floor.name} taban · ${edge.name} kenar. Bu kombinasyon üretilebilir; görsel temsilidir.`}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/55">
          <span className="inline-flex items-center gap-1.5">
            <PaletteIcon className="h-3.5 w-3.5 text-[#e3262e]" aria-hidden="true" />
            {FLOOR_COLORS.length * EDGE_COLORS.length} üretilebilir kombinasyon
          </span>
          <span className="inline-flex items-center gap-1.5">
            <RulerIcon className="h-3.5 w-3.5 text-[#e3262e]" aria-hidden="true" />
            Araca özel kalıp
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheckIcon className="h-3.5 w-3.5 text-[#e3262e]" aria-hidden="true" />
            Üretim öncesi uyum teyidi
          </span>
        </div>

        {/* Gerçek ürün uygulama fotoğrafları / videoları */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Gerçek Uygulama Örnekleri
            </h3>
          </div>
          <div className="flex max-w-full gap-3 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-white/10">
            {CONFIGURATOR_GALLERY_ITEMS.map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setSelectedGalleryIndex(idx)}
                aria-label={`Uygulama örneğini büyüt, görsel ${idx + 1}`}
                className="relative h-20 w-16 flex-shrink-0 cursor-pointer overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] transition-all duration-300 hover:border-white/25 active:scale-95"
              >
                {item.type === "photo" ? (
                  <Image
                    src={item.src}
                    alt="EVA paspas uygulaması"
                    fill
                    sizes="64px"
                    loading={idx < 4 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                ) : (
                  <div className="relative h-full w-full bg-black">
                    <video
                      src={item.src}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover opacity-70"
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-white/80">
                      <PlayIcon className="h-4 w-4 fill-white/50" />
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Seçenekler */}
      <div className="min-w-0 max-w-full space-y-5 lg:col-start-2 lg:row-start-2">
        {/* Kalite Seçimi */}
        <section className={`space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_14px_40px_rgba(25,23,20,0.04)] sm:p-6 ${mobileStep === 2 ? "block" : "hidden lg:block"}`}>
          <h2 className="flex items-baseline gap-3 font-heading text-2xl font-bold text-white">
            <span className="text-sm font-bold text-[#e3262e]">02</span>
            Kalite Seçimi
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <motion.button
              type="button"
              data-testid="quality-ithal"
              onClick={() => setQuality("ithal")}
              aria-pressed={quality === "ithal"}
              style={{
                borderColor:
                  quality === "ithal" ? "#e3262e" : "rgba(255, 255, 255, 0.15)",
              }}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className={`flex flex-col p-5 rounded-2xl border text-left relative overflow-hidden group cursor-pointer transition-colors duration-300 ${
                quality === "ithal"
                  ? "border-[#e3262e] bg-[#e3262e]/[0.12] text-white shadow-[0_0_0_3px_rgba(227,38,46,0.18)]"
                  : "border-white/10 bg-white/[0.04] text-white hover:border-white/25 hover:bg-white/[0.06]"
              }`}
            >
              <div className="absolute right-0 top-0 rounded-bl-xl bg-[#e3262e]/[0.07] p-2.5 text-[8px] font-bold uppercase tracking-widest text-[#e3262e]">İthal Sınıfı</div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/45">İTHAL KALİTE</span>
              <span className="mt-2.5 text-2xl font-extrabold tracking-tight">
                {formatPrice(MAT_PRICING.basePrice)}
              </span>
              <span className="mt-2.5 text-[11px] leading-relaxed text-white/55">
                Derin hücreli EVA malzeme ve yoğun kullanıma uygun dayanıklı yapı.
              </span>
            </motion.button>
            <motion.button
              type="button"
              data-testid="quality-yerli"
              onClick={() => setQuality("yerli")}
              aria-pressed={quality === "yerli"}
              style={{
                borderColor:
                  quality === "yerli" ? "#e3262e" : "rgba(255, 255, 255, 0.15)",
              }}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className={`flex flex-col p-5 rounded-2xl border text-left relative overflow-hidden group cursor-pointer transition-colors duration-300 ${
                quality === "yerli"
                  ? "border-[#e3262e] bg-[#e3262e]/[0.12] text-white shadow-[0_0_0_3px_rgba(227,38,46,0.18)]"
                  : "border-white/10 bg-white/[0.04] text-white hover:border-white/25 hover:bg-white/[0.06]"
              }`}
            >
              <div className="absolute right-0 top-0 rounded-bl-xl bg-white/[0.06] p-2.5 text-[8px] font-bold uppercase tracking-widest text-white/45">Premium Yerli</div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/45">YERLİ KALİTE</span>
              <span className="mt-2.5 text-2xl font-extrabold tracking-tight">
                {formatPrice(MAT_PRICING.yerliBasePrice)}
              </span>
              <span className="mt-2.5 text-[11px] leading-relaxed text-white/55">
                Yüksek kaliteli yerli üretim, şık kenar biyeleri ve dayanıklı yapısı.
              </span>
            </motion.button>
          </div>
        </section>

        {/* Merged Color Section (Taban + Kenar) */}
        <section className={`space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_14px_40px_rgba(25,23,20,0.04)] sm:p-6 ${mobileStep === 3 ? "block" : "hidden lg:block"}`}>
          <h2 className="flex items-baseline gap-3 font-heading text-2xl font-bold text-white">
            <span className="text-sm font-bold text-[#e3262e]">03</span>
            Renkler
          </h2>
          <div className="space-y-6 pt-2">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="border-l-2 border-[#e3262e] pl-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white">Taban Rengi</span>
                <span className="inline-flex items-center gap-2 text-xs font-normal normal-case tracking-normal text-white/65">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 rounded-sm border border-white/25"
                    style={{ backgroundColor: floor.hex }}
                  />
                  {floor.name}
                </span>
              </div>
              <ColorPicker
                label="Taban Rengi"
                colors={FLOOR_COLORS}
                selected={floor}
                onSelect={selectFloor}
                showHeading={false}
              />
            </div>
            <div className="border-t border-white/10 pt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="border-l-2 border-[#e3262e] pl-3 text-[11px] font-bold uppercase tracking-[0.16em] text-white">Kenar (Overlok) Rengi</span>
                <span className="inline-flex items-center gap-2 text-xs font-normal normal-case tracking-normal text-white/65">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 rounded-sm border border-white/25"
                    style={{ backgroundColor: edge.hex }}
                  />
                  {edge.name}
                </span>
              </div>
              <ColorPicker
                label="Kenar (Overlok) Rengi"
                colors={EDGE_COLORS}
                selected={edge}
                onSelect={selectEdge}
                showHeading={false}
              />
            </div>
          </div>
        </section>

        {/* Collapsed Extras Accordion */}
        <section className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] shadow-[0_14px_40px_rgba(25,23,20,0.04)] ${mobileStep === 4 ? "block" : "hidden lg:block"}`}>
          <button
            type="button"
            data-testid="extras-toggle"
            onClick={() => setExtrasExpanded(!extrasExpanded)}
            className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 font-heading text-2xl font-bold text-white outline-none transition-colors hover:bg-white/[0.04] sm:p-6"
            aria-expanded={extrasExpanded}
          >
            <span className="flex flex-col gap-1.5 text-left">
              <span className="flex items-baseline gap-3">
                <span className="text-sm font-bold text-[#e3262e]">04</span>
                <span>Ekstralar ve Çantalar</span>
              </span>
              {!extrasExpanded && (
                <span className="text-xs font-normal normal-case tracking-normal text-white/50">
                  Topukluk, logo, bagaj paspası, bagaj çantası
                </span>
              )}
            </span>
            <span className={`text-xl font-medium text-[#e3262e] transition-transform duration-300 ${extrasExpanded ? "rotate-45" : ""}`}>
              +
            </span>
          </button>
          <AnimatePresence initial={false}>
            {extrasExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="border-t border-white/10 px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
                  <ExtrasSelector
                    heelPad={heelPad}
                    trunkMat={trunkMat}
                    heelPadPrice={MAT_PRICING.heelPadPrice}
                    trunkMatPrice={quality === "yerli" ? MAT_PRICING.yerliTrunkMatPrice : MAT_PRICING.trunkMatPrice}
                    onHeelPadChange={setHeelPad}
                    onTrunkMatChange={setTrunkMat}
                    logoCount={logoCount}
                    logoPrice={MAT_PRICING.logoPrice}
                    onLogoCountChange={setLogoCount}
                    bagSize={bagSize}
                    onBagSizeChange={setBagSize}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Material Tech Highlight */}
        <section className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 ${mobileStep === 4 ? "block" : "hidden lg:block"}`}>
          <div className="flex items-start gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10">
              <Image
                src="/media/real-eva-cargo-detail.jpg"
                alt="3D Hücre Yapısı"
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>
            <div>
              <h3 className="flex items-center gap-2 font-heading text-sm font-bold tracking-wider text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-red)]" />
                Derin EVA Hücre Yapısı
              </h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-white/55">
                Derin hücreler su, kum ve çamurun yüzeyde dağılmasını azaltmaya yardımcı olur; paspas çıkarılarak kolayca temizlenebilir.
              </p>
            </div>
          </div>
        </section>

        <div className={mobileStep === 4 ? "block" : "hidden lg:block"}>
          <ConfigSummary
            vehicleLabel={vehicleLabel}
            configSummary={configSummary}
            totalPrice={totalPrice}
            onAddToCart={handleAddToCart}
            canAdd={canAdd}
          />
        </div>
      </div>
      </div>

      {selectedGalleryIndex !== null && (
        <GalleryLightbox
          items={CONFIGURATOR_GALLERY_ITEMS}
          initialIndex={selectedGalleryIndex}
          onClose={() => setSelectedGalleryIndex(null)}
        />
      )}

      {/* Mobile Sticky Bottom Price/CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b0b0b]/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-12px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <div>
            <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">Toplam</span>
            <span className="text-xl font-bold text-white">
              {canAdd ? formatPrice(totalPrice) : "—"}
            </span>
            {!canAdd && (
              <span className="mt-0.5 block text-[10px] text-white/45">Araç seçin</span>
            )}
          </div>
          <button
            type="button"
            onClick={handleMobilePrimary}
            className="btn-press min-h-12 flex-1 rounded-xl bg-[#e3262e] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#c91f28]"
          >
            {mobilePrimaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
