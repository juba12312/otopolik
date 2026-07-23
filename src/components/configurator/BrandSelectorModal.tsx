"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { XIcon, SearchIcon } from "lucide-react";
import { getAllBrands } from "@/lib/vehicle-data";
import { OTHER_VEHICLE_BRAND } from "@/lib/vehicle-compatibility";
import BrandLogo from "@/components/BrandLogo";
import { useModalDialog } from "./useModalDialog";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (brand: string) => void;
  selectedBrand: string;
  tone?: "dark" | "light";
};

const POPULAR_BRANDS = [
  "BMW",
  "Audi",
  "Mercedes-Benz",
  "Volkswagen",
  "Renault",
  "Fiat",
  "Ford",
  "Toyota",
  "Opel",
  "Peugeot",
  "Hyundai",
  "Honda",
  "Togg",
  "Tesla",
  "Citroen",
  "Dacia",
];

export default function BrandSelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedBrand,
  tone = "dark",
}: Props) {
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const allBrands = useMemo(() => getAllBrands(), []);
  const isLight = tone === "light";

  useModalDialog(isOpen, onClose, dialogRef);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allBrands;
    return allBrands.filter((b) => b.toLowerCase().includes(q));
  }, [search, allBrands]);

  const handleSelect = (brand: string) => {
    onSelect(brand);
    onClose();
    setSearch("");
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[9999] bg-black/55 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="brand-selector-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: "-47%", x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-47%", x: "-50%" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`fixed left-1/2 top-1/2 z-[10000] flex h-[85vh] w-[92vw] max-w-2xl flex-col rounded-2xl border p-5 shadow-2xl sm:p-7 ${
              isLight
                ? "border-black/10 bg-[#f8f7f3] text-[#111214]"
                : "border-border bg-surface text-white backdrop-blur-xl"
            }`}
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between border-b pb-4 ${
                isLight ? "border-black/10" : "border-white/5"
              }`}
            >
              <div>
                <h3
                  id="brand-selector-title"
                  className={`text-lg font-extrabold tracking-tight ${
                    isLight ? "text-[#111214]" : "text-gradient-white uppercase tracking-wider"
                  }`}
                >
                  Araç Markası Seçin
                </h3>
                <p className={`mt-1 text-xs ${isLight ? "text-black/50" : "text-white/50"}`}>
                  Uyumlu kalıplarımızı listelemek için araç markanızı seçin.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Marka seçimini kapat"
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                  isLight
                    ? "border-black/10 bg-white text-black/55 hover:border-black/20 hover:text-black"
                    : "border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                }`}
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative mt-5">
              <span
                className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                  isLight ? "text-black/35" : "text-white/40"
                }`}
              >
                <SearchIcon className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Marka ara… (Örn: BMW, Togg, Audi)"
                aria-label="Araç markası ara"
                className={`min-h-12 w-full rounded-xl border py-3 pl-11 pr-4 text-sm font-medium transition-all focus:border-[#e3262e] focus:outline-none focus:ring-2 focus:ring-[#e3262e]/10 ${
                  isLight
                    ? "border-black/10 bg-white text-[#111214] placeholder:text-black/35"
                    : "border-border bg-black/40 text-white placeholder:text-white/30"
                }`}
              />
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto mt-6 pr-1 scrollbar-thin scrollbar-thumb-white/10">
              {!search ? (
                <>
                  {/* Popular Brands Title */}
                  <h4
                    className={`mb-3 text-[10px] font-bold uppercase tracking-[0.18em] ${
                      isLight ? "text-black/45" : "font-mono text-white/40"
                    }`}
                  >
                    Popüler Markalar
                  </h4>
                  {/* Popular Grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
                    {POPULAR_BRANDS.map((brand) => {
                      const isActive = selectedBrand === brand;
                      return (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => handleSelect(brand)}
                          className={`group flex flex-col items-center justify-center gap-2.5 rounded-xl border p-4 transition-all duration-200 ${
                            isActive
                              ? isLight
                                ? "border-[#e3262e] bg-red-50 text-[#111214]"
                                : "border-[var(--brand-red)] bg-[var(--brand-red)]/10 text-white shadow-[0_0_15px_rgba(237,27,36,0.15)]"
                              : isLight
                                ? "border-black/10 bg-white text-black/75 hover:border-black/25 hover:text-black"
                                : "border-white/5 bg-white/[0.02] text-white/80 hover:scale-[1.03] hover:border-white/15 hover:bg-white/[0.05]"
                          }`}
                        >
                          <BrandLogo
                            brand={brand}
                            className={`h-7 w-7 transition-colors duration-300 ${
                              isActive
                                ? "text-[var(--brand-red)]"
                                : isLight
                                  ? "text-black/55 group-hover:text-black"
                                  : "text-white/60 group-hover:text-white"
                            }`}
                          />
                          <span className="text-[11px] font-bold tracking-wider">{brand}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : null}

              {/* All Brands Section */}
              <h4
                className={`mb-3 text-[10px] font-bold uppercase tracking-[0.18em] ${
                  isLight ? "text-black/45" : "font-mono text-white/40"
                }`}
              >
                {search ? "Arama Sonuçları" : "Tüm Markalar"}
              </h4>

              {filteredBrands.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-6">
                  {filteredBrands.map((brand) => {
                    const isActive = selectedBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => handleSelect(brand)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                          isActive
                            ? isLight
                              ? "border-[#e3262e] bg-red-50 text-[#111214]"
                              : "border-[var(--brand-red)] bg-[var(--brand-red)]/10 text-white"
                            : isLight
                              ? "border-black/10 bg-white text-black/70 hover:border-black/25 hover:text-black"
                              : "border-white/5 bg-white/[0.01] text-white/70 hover:border-white/10 hover:bg-white/[0.04]"
                        }`}
                      >
                        <BrandLogo
                          brand={brand}
                          className={`h-5 w-5 shrink-0 ${
                            isLight ? "text-black/50" : "text-white/50"
                          }`}
                        />
                        <span className="text-xs font-semibold tracking-wide truncate">{brand}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleSelect(OTHER_VEHICLE_BRAND)}
                    className={`flex items-center gap-3 rounded-xl border border-dashed bg-transparent p-3.5 text-left transition-all ${
                      isLight
                        ? "border-black/20 text-black/60 hover:border-black/40 hover:text-black"
                        : "border-white/20 text-white/60 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-bold ${
                        isLight ? "border-black/10 bg-black/[0.03]" : "border-white/10 bg-white/5"
                      }`}
                    >
                      ?
                    </span>
                    <span className="text-xs font-semibold tracking-wide">Diğer / Listede yok</span>
                  </button>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p
                    className={`text-sm font-medium ${
                      isLight ? "text-black/45" : "text-white/40"
                    }`}
                  >
                    Aradığınız marka bulunamadı.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelect(OTHER_VEHICLE_BRAND)}
                    className={`mt-4 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      isLight
                        ? "border-black/10 bg-white text-[#111214] hover:border-black/25"
                        : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                    }`}
                  >
                    Diğer / Manuel Giriş Yap →
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return mounted ? createPortal(modalContent, document.body) : null;
}
