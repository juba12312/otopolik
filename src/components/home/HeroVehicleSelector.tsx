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
    "flex min-h-13 w-full items-center justify-between rounded-xl border border-white/12 bg-white/[0.04] px-4 text-left text-sm text-white transition hover:border-white/25 focus-visible:border-[color:var(--red-hot)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--red-hot)]/25 disabled:cursor-not-allowed disabled:bg-white/[0.02] disabled:text-white/30";

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end lg:gap-3"
    >
      <div>
        <label className="mb-2 block text-xs font-semibold text-white/60">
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
            <span className="text-white/40">Marka seçin</span>
          )}
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-white/40" />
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
          tone="dark"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-white/60">
          Model
        </label>
        <button
          type="button"
          aria-label="Model"
          disabled={!selectedBrand}
          onClick={() => setIsModelOpen(true)}
          className={fieldClass}
        >
          <span className={selectedModel ? "truncate" : "text-white/40"}>
            {selectedModel || "Model seçin"}
          </span>
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-white/40" />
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
          tone="dark"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-white/60">
          Yıl
        </label>
        <button
          type="button"
          aria-label="Yıl"
          disabled={!selectedModel}
          onClick={() => setIsYearOpen(true)}
          className={fieldClass}
        >
          <span className={selectedYear ? "" : "text-white/40"}>
            {selectedYear || "Yıl seçin"}
          </span>
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-white/40" />
        </button>
        <YearSelectorModal
          isOpen={isYearOpen}
          onClose={() => setIsYearOpen(false)}
          onSelect={setSelectedYear}
          selectedYear={selectedYear}
          years={years}
          tone="dark"
        />
      </div>

      <button
        type="submit"
        className="btn-press mt-2 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[color:var(--brand-red)] px-7 text-sm font-bold uppercase tracking-[0.08em] text-white transition hover:bg-[color:var(--brand-red-dark)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--red-hot)] lg:mt-0 lg:w-auto"
      >
        Göster
        <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
      </button>
    </form>
  );
}
