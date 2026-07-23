"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppLink, useStoreSettings } from "@/context/settings-context";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

type Props = {
  vehicleLabel: string;
  configSummary: string;
  totalPrice: number;
  onAddToCart: () => void;
  canAdd: boolean;
};

export default function ConfigSummary({
  vehicleLabel,
  configSummary,
  totalPrice,
  onAddToCart,
  canAdd,
}: Props) {
  const settings = useStoreSettings();
  const [showAdded, setShowAdded] = useState(false);

  const animatedPrice = useAnimatedNumber(totalPrice, formatPrice, {
    stiffness: 100,
    damping: 20,
    mass: 0.5,
  });

  const whatsappHref = buildWhatsAppLink(
    settings.whatsappNumber,
    `Merhaba, özel tasarım paspas istiyorum.\nAraç: ${vehicleLabel || "(belirtilecek)"}\nTasarım: ${configSummary}\nTahmini fiyat: ${canAdd ? formatPrice(totalPrice) : "(araç seçilince belirlenir)"}`
  );

  const handleAddToCart = useCallback(() => {
    onAddToCart();
    if (canAdd) {
      setShowAdded(true);
      setTimeout(() => setShowAdded(false), 1500);
    }
  }, [onAddToCart, canAdd]);

  return (
    <section
      aria-label="Sipariş özeti"
      className="rounded-2xl border border-black/10 bg-white p-5 shadow-[0_14px_40px_rgba(25,23,20,0.05)] sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 sm:items-start">
        <div className="min-w-0">
          <p className="hidden text-[11px] font-bold uppercase tracking-[0.16em] text-black/45 sm:block">Tasarımınız</p>
          <p className="truncate text-sm font-semibold text-[#111214] sm:mt-1">
            {vehicleLabel || "Araç seçilmedi"}
          </p>
          <p className="truncate text-xs text-black/50">{configSummary}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="hidden text-[11px] font-bold uppercase tracking-[0.16em] text-black/45 sm:block">Toplam</p>
          <p className="text-2xl font-bold text-[#111214] sm:text-3xl">
            {canAdd ? animatedPrice : "—"}
          </p>
        </div>
      </div>
      <div className="relative mt-3 flex gap-3 sm:mt-5">
        <span data-testid="config-total" className="sr-only">
          {canAdd ? formatPrice(totalPrice) : ""}
        </span>
        <motion.button
          type="button"
          data-testid="config-add-to-cart"
          onClick={handleAddToCart}
          whileTap={{ scale: 0.95 }}
          className="btn-press relative min-h-11 flex-1 overflow-hidden rounded-xl bg-[#e3262e] px-6 py-3 text-sm font-bold text-white hover:bg-[#c91f28] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3262e] sm:py-3.5"
        >
          <AnimatePresence mode="wait">
            {showAdded ? (
              <motion.span
                key="added"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="flex items-center justify-center gap-1.5"
              >
                <CheckIcon className="h-4 w-4" />
                Eklendi
              </motion.span>
            ) : (
              <motion.span
                key="add"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
              >
                {canAdd ? "Sepete Ekle" : "Önce aracını seç"}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Floating "Eklendi ✓" badge */}
        <AnimatePresence>
          {showAdded && (
            <motion.div
              initial={{ opacity: 0, y: 0, scale: 0.8 }}
              animate={{ opacity: 1, y: -40, scale: 1 }}
              exit={{ opacity: 0, y: -60 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="pointer-events-none absolute left-1/4 top-0 z-30 rounded-full bg-[#25D366]/90 px-3 py-1 text-xs font-bold text-white shadow-lg backdrop-blur"
            >
              Eklendi ✓
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 hidden min-h-11 w-full items-center justify-center gap-1 text-sm font-semibold text-black/50 hover:text-[#111214] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3262e] sm:inline-flex"
      >
        Kararsız mısınız? Tasarımı WhatsApp&apos;tan danışın
        <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
      </a>
      {!canAdd && (
        <p className="mt-3 rounded-xl border border-dashed border-black/15 bg-[#f8f7f3] px-3 py-2 text-center text-xs text-black/50">
          Sepete eklemek için önce marka ve modelinizi seçin.
        </p>
      )}
    </section>
  );
}
