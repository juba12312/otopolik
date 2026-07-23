"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, ChevronDownIcon } from "lucide-react";

import BrandLogo from "@/components/BrandLogo";
import BrandSelectorModal from "@/components/configurator/BrandSelectorModal";
import ModelSelectorModal from "@/components/configurator/ModelSelectorModal";
import YearSelectorModal from "@/components/configurator/YearSelectorModal";

export default function HeroVehicleSelector() {
  const router = useRouter();
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [isBrandOpen, setIsBrandOpen] = useState(false);
  const [isModelOpen, setIsModelOpen] = useState(false);
  const [isYearOpen, setIsYearOpen] = useState(false);

  const years = useMemo(
    () => Array.from({ length: 37 }, (_, index) => String(2026 - index)),
    []
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedBrand) {
      setIsBrandOpen(true);
      return;
    }

    const query = new URLSearchParams({ marka: selectedBrand });
    if (selectedModel) query.set("model", selectedModel);
    if (selectedYear) query.set("yil", selectedYear);
    router.push(`/olusturucu?${query.toString()}`);
  };

  const fieldClass =
    "flex min-h-12 w-full items-center justify-between rounded-xl border border-black/10 bg-white px-4 text-left text-sm text-[#171717] transition hover:border-black/25 focus-visible:border-[#e3262e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3262e]/15 disabled:cursor-not-allowed disabled:bg-[#f2f1ed] disabled:text-black/30";

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl border border-black/10 bg-white/95 p-4 shadow-[0_18px_55px_rgba(28,26,22,0.08)] sm:p-5"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-2 block text-xs font-semibold text-black/70">
            Marka
          </label>
          <button
            type="button"
            aria-label="Marka"
            onClick={() => setIsBrandOpen(true)}
            className={fieldClass}
          >
            {selectedBrand ? (
              <span className="flex min-w-0 items-center gap-2">
                <BrandLogo brand={selectedBrand} className="h-5 w-5 shrink-0" />
                <span className="truncate">{selectedBrand}</span>
              </span>
            ) : (
              <span className="text-black/45">Marka seçin</span>
            )}
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-black/40" />
          </button>
          <BrandSelectorModal
            isOpen={isBrandOpen}
            onClose={() => setIsBrandOpen(false)}
            onSelect={(brand) => {
              setSelectedBrand(brand);
              setSelectedModel("");
              setSelectedYear("");
            }}
            selectedBrand={selectedBrand}
            tone="light"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-black/70">
            Model
          </label>
          <button
            type="button"
            aria-label="Model"
            disabled={!selectedBrand}
            onClick={() => setIsModelOpen(true)}
            className={fieldClass}
          >
            <span className={selectedModel ? "truncate" : "text-black/45"}>
              {selectedModel || "Model seçin"}
            </span>
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-black/40" />
          </button>
          <ModelSelectorModal
            isOpen={isModelOpen}
            onClose={() => setIsModelOpen(false)}
            onSelect={(model) => {
              setSelectedModel(model);
              setSelectedYear("");
            }}
            selectedModel={selectedModel}
            brand={selectedBrand}
            tone="light"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-black/70">
            Yıl
          </label>
          <button
            type="button"
            aria-label="Yıl"
            disabled={!selectedModel}
            onClick={() => setIsYearOpen(true)}
            className={fieldClass}
          >
            <span className={selectedYear ? "" : "text-black/45"}>
              {selectedYear || "Yıl seçin"}
            </span>
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-black/40" />
          </button>
          <YearSelectorModal
            isOpen={isYearOpen}
            onClose={() => setIsYearOpen(false)}
            onSelect={setSelectedYear}
            selectedYear={selectedYear}
            years={years}
            tone="light"
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 inline-flex min-h-13 w-full items-center justify-center rounded-xl bg-[#e3262e] px-6 text-sm font-bold text-white transition hover:bg-[#c91f28] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3262e] sm:w-auto"
      >
        Aracını Seç ve Tasarla
        <ArrowRightIcon aria-hidden="true" className="ml-3 h-4 w-4" />
      </button>
    </form>
  );
}
