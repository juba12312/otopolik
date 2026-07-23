"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { XIcon, SearchIcon } from "lucide-react";
import { getModelsByBrand } from "@/lib/vehicle-data";
import BrandLogo from "@/components/BrandLogo";
import CarBodySilhouette from "@/components/CarBodySilhouette";
import vehicleImages from "@/lib/vehicle-images.json";
import { useModalDialog } from "./useModalDialog";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (model: string, bodyType: string) => void;
  selectedModel: string;
  brand: string;
  tone?: "dark" | "light";
};

const POPULAR_MODELS_BY_BRAND: Record<string, string[]> = {
  BMW: ["3 Serisi Sedan", "5 Serisi Sedan", "1 Serisi Hatchback", "X5 SUV"],
  Audi: ["A3 Sedan", "A3 Sportback", "A4 Sedan", "A6 Sedan", "Q3 SUV"],
  "Mercedes-Benz": ["C Serisi Sedan", "E Serisi Sedan", "A Serisi Hatchback", "CLA Coupe"],
  Volkswagen: ["Golf Hatchback", "Passat Sedan", "Polo Hatchback", "Tiguan SUV"],
  Renault: ["Clio Hatchback", "Megane Sedan", "Fluence Sedan", "Symbol Sedan"],
  Fiat: ["Egea Sedan", "Egea Cross", "Linea Sedan", "Punto Hatchback"],
  Ford: ["Focus Sedan", "Focus Hatchback", "Fiesta Hatchback", "Puma SUV"],
  Toyota: ["Corolla Sedan", "Yaris Hatchback", "C-HR SUV", "Auris Hatchback"],
  Opel: ["Astra Hatchback", "Corsa Hatchback", "Insignia Sedan", "Mokka SUV"],
  Peugeot: ["3008 SUV", "2008 SUV", "308 Hatchback", "208 Hatchback"],
  Hyundai: ["i20 Hatchback", "i30 Hatchback", "Tucson SUV", "Elantra Sedan"],
  Honda: ["Civic Sedan", "Accord Sedan", "CR-V SUV", "HR-V SUV"],
  Citroen: ["C3 Hatchback", "C4 Hatchback", "C-Elysee Sedan", "C5 Aircross SUV"],
  Dacia: ["Duster SUV", "Sandero Stepway", "Logan Sedan", "Spring Hatchback"],
  Togg: ["T10X SUV", "T10F Liftback"],
  Tesla: ["Model Y SUV", "Model 3 Sedan"],
};

export default function ModelSelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedModel,
  brand,
  tone = "dark",
}: Props) {
  const [search, setSearch] = useState("");
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const isLight = tone === "light";

  useModalDialog(isOpen, onClose, dialogRef);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const models = useMemo(() => {
    if (!brand) return [];
    return getModelsByBrand(brand);
  }, [brand]);

  const popularModels = useMemo(() => {
    if (!brand) return [];
    return POPULAR_MODELS_BY_BRAND[brand] || [];
  }, [brand]);

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return models;
    return models.filter((m) => m.name.toLowerCase().includes(q));
  }, [search, models]);

  const handleSelect = (modelName: string, bodyType: string) => {
    onSelect(modelName, bodyType);
    onClose();
    setSearch("");
  };

  const getModelImageUrl = (brandName: string, modelName: string): string | null => {
    const brandData = (vehicleImages.models as Record<string, Record<string, string>>)[brandName];
    if (!brandData) return null;

    // Direct match
    if (brandData[modelName]) return brandData[modelName];

    // Substring / Prefix match
    const keys = Object.keys(brandData).sort((a, b) => b.length - a.length);
    for (const key of keys) {
      if (
        modelName.toLowerCase().startsWith(key.toLowerCase()) ||
        modelName.toLowerCase().includes(key.toLowerCase())
      ) {
        return brandData[key];
      }
    }

    return null;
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
            aria-labelledby="model-selector-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, y: "-47%", x: "-50%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%", x: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-47%", x: "-50%" }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={`fixed left-1/2 top-1/2 z-[10000] flex h-[80vh] w-[92vw] max-w-2xl flex-col rounded-2xl border p-5 shadow-2xl sm:p-7 ${
              isLight
                ? "border-black/10 bg-[#f8f7f3] text-[#111214]"
                : "border-border bg-surface text-white backdrop-blur-xl"
            }`}
          >
            {/* Selected Brand Display at top */}
            <div
              className={`flex items-center justify-between border-b pb-4 ${
                isLight ? "border-black/10" : "border-white/5"
              }`}
            >
              <div className="flex items-center gap-3">
                <BrandLogo
                  brand={brand}
                  className={`h-7 w-7 shrink-0 ${
                    isLight ? "text-black/70" : "text-white/80"
                  }`}
                />
                <div>
                  <h3
                    id="model-selector-title"
                    className={`text-base font-extrabold ${
                      isLight ? "tracking-tight text-[#111214]" : "text-gradient-white uppercase tracking-wider"
                    }`}
                  >
                    {brand} Modelini Seçin
                  </h3>
                  <p className={`mt-1 text-xs ${isLight ? "text-black/50" : "text-white/50"}`}>
                    {brand} serisi veya model ailesini belirtin.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Model seçimini kapat"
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
                placeholder="Model ara… (Örn: 3 Serisi, A3, Golf)"
                aria-label="Araç modeli ara"
                className={`min-h-12 w-full rounded-xl border py-3 pl-11 pr-4 text-sm font-medium transition-all focus:border-[#e3262e] focus:outline-none focus:ring-2 focus:ring-[#e3262e]/10 ${
                  isLight
                    ? "border-black/10 bg-white text-[#111214] placeholder:text-black/35"
                    : "border-border bg-black/40 text-white placeholder:text-white/30"
                }`}
              />
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto mt-6 pr-1 scrollbar-thin scrollbar-thumb-white/10">
              {!search && popularModels.length > 0 && (
                <div
                  className={`mb-6 border-b pb-5 ${
                    isLight ? "border-black/10" : "border-white/5"
                  }`}
                >
                  <h4
                    className={`mb-3 text-[10px] font-bold uppercase tracking-[0.18em] ${
                      isLight ? "text-black/45" : "font-mono text-white/40"
                    }`}
                  >
                    Öne Çıkan Modeller
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {popularModels.map((popModelName) => {
                      const actualModel = models.find(m => m.name.toLowerCase() === popModelName.toLowerCase()) ||
                                          models.find(m => m.name.toLowerCase().startsWith(popModelName.toLowerCase())) ||
                                          models.find(m => m.name.toLowerCase().includes(popModelName.toLowerCase()));

                      const displayName = popModelName.replace(/\s+(Sedan|Hatchback|SUV|Coupe|Cabrio|MPV|Station Wagon|Pickup|Van|Roadster|Liftback|Sportback|Fastback|Crossover|Microcar)$/i, "");

                      if (!actualModel) return null;
                      const isActive = selectedModel === actualModel.name;

                      return (
                        <button
                          key={popModelName}
                          type="button"
                          onClick={() => handleSelect(actualModel.name, actualModel.bodyType)}
                          className={`btn-press rounded-full border px-4 py-2 text-xs font-bold transition-all duration-200 ${
                            isActive
                              ? isLight
                                ? "border-[#e3262e] bg-red-50 text-[#111214]"
                                : "border-[var(--brand-red)] bg-[var(--brand-red)]/15 text-white shadow-[0_0_12px_rgba(237,27,36,0.25)]"
                              : isLight
                                ? "border-black/10 bg-white text-black/65 hover:border-black/25 hover:text-black"
                                : "border-white/5 bg-white/[0.02] text-white/75 hover:scale-[1.03] hover:border-white/12 hover:bg-white/[0.05] hover:text-white"
                          }`}
                        >
                          {displayName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* All Models Title */}
              {!search && (
                <h4
                  className={`mb-3 text-[10px] font-bold uppercase tracking-[0.18em] ${
                    isLight ? "text-black/45" : "font-mono text-white/40"
                  }`}
                >
                  Tüm Modeller
                </h4>
              )}
              {filteredModels.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pb-6">
                  {filteredModels.map((model) => {
                    const isActive = selectedModel === model.name;
                    const modelImgUrl = getModelImageUrl(brand, model.name);

                    return (
                      <button
                        key={model.name}
                        type="button"
                        onClick={() => handleSelect(model.name, model.bodyType)}
                        className={`group flex flex-col items-center justify-center gap-3 rounded-xl border p-5 text-center transition-all duration-200 ${
                          isActive
                            ? isLight
                              ? "border-[#e3262e] bg-red-50 text-[#111214]"
                              : "border-[var(--brand-red)] bg-[var(--brand-red)]/10 text-white shadow-[0_0_15px_rgba(237,27,36,0.15)]"
                            : isLight
                              ? "border-black/10 bg-white text-black/75 hover:border-black/25 hover:text-black"
                              : "border-white/5 bg-white/[0.02] text-white/80 hover:scale-[1.03] hover:border-white/15 hover:bg-white/[0.05]"
                        }`}
                      >
                        {modelImgUrl ? (
                          <div className="h-10 w-24 flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={modelImgUrl}
                              alt={`${model.name} silüeti`}
                              className={`h-full w-full object-contain filter transition-all duration-300 ${
                                isActive
                                  ? "brightness-100"
                                  : isLight
                                    ? "opacity-70 group-hover:opacity-100"
                                    : "brightness-90 opacity-60 group-hover:opacity-100 group-hover:brightness-100"
                              }`}
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <CarBodySilhouette
                            bodyType={model.bodyType}
                            className={`h-9 w-20 transition-colors duration-300 ${
                              isActive
                                ? "text-[var(--brand-red)]"
                                : isLight
                                  ? "text-black/35 group-hover:text-black/70"
                                  : "text-white/40 group-hover:text-white/80"
                            }`}
                          />
                        )}
                        <div className="flex flex-col">
                          <span className="text-[13px] font-bold tracking-wider">{model.name}</span>
                          <span
                            className={`mt-0.5 text-[10px] uppercase tracking-wider ${
                              isLight ? "text-black/40" : "text-white/40"
                            }`}
                          >
                            {model.bodyType}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p
                    className={`text-sm font-medium ${
                      isLight ? "text-black/45" : "text-white/40"
                    }`}
                  >
                    Aradığınız model bulunamadı.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelect(search, "Sedan")}
                    className={`mt-4 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                      isLight
                        ? "border-black/10 bg-white text-[#111214] hover:border-black/25"
                        : "border-white/10 bg-white/5 text-white hover:bg-white/10"
                    }`}
                  >
                    &quot;{search}&quot; Modelini Manuel Ekle →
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
