"use client";

import { useState } from "react";
import {
  OTHER_VEHICLE_BRAND,
  type VehicleDetails,
} from "@/lib/vehicle-compatibility";
import { ChevronDown } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import BrandSelectorModal from "@/components/configurator/BrandSelectorModal";
import ModelSelectorModal from "@/components/configurator/ModelSelectorModal";

type Props = {
  value: VehicleDetails;
  onChange: (next: VehicleDetails) => void;
  idPrefix: string;
  showError?: boolean;
  className?: string;
  tone?: "dark" | "light";
};

const getFieldClass = (
  isInvalid: boolean,
  showError: boolean,
  tone: "dark" | "light"
) => {
  return `mt-1.5 min-h-12 w-full rounded-xl border px-4 py-3 text-sm font-medium transition-all focus:outline-none ${
    isInvalid && showError
      ? tone === "light"
        ? "animate-pulse border-red-500/85 bg-red-50 text-[#111214] shadow-[0_0_0_3px_rgba(239,68,68,0.12)] placeholder:text-black/35"
        : "input-rich animate-pulse border-red-500/85 bg-red-950/10 text-white shadow-[0_0_15px_rgba(239,68,68,0.35)] placeholder:text-white/55"
      : tone === "light"
        ? "border-black/10 bg-white text-[#111214] shadow-[0_8px_24px_rgba(25,23,20,0.035)] placeholder:text-black/35 hover:border-black/20 focus:border-[#e3262e] focus:shadow-[0_0_0_3px_rgba(227,38,46,0.1)]"
        : "input-rich border-white/15 bg-black/40 text-white backdrop-blur-md placeholder:text-white/55 focus:border-[var(--brand-red)] focus:shadow-[0_0_15px_rgba(237,27,36,0.3)]"
  }`;
};

export default function VehicleDetailsFields({
  value,
  onChange,
  idPrefix,
  showError = false,
  className = "",
  tone = "dark",
}: Props) {
  const [isBrandOpen, setIsBrandOpen] = useState(false);
  const [isModelOpen, setIsModelOpen] = useState(false);

  const update = (patch: Partial<VehicleDetails>) => {
    onChange({ ...value, ...patch });
  };

  const isBrandInvalid = !value.brand.trim();
  const isModelInvalid = !value.model.trim();
  const isYearInvalid = !/^\d{4}$/.test(value.year.trim());
  const isBodyInvalid = value.bodyOrChassis.trim().length < 2;
  const isLight = tone === "light";
  const labelClass = isLight ? "text-black/70" : "text-foreground";
  const valueClass = isLight ? "text-[#111214]" : "text-white/90";
  const placeholderClass = isLight ? "text-black/40" : "text-white/65";
  const iconClass = isLight ? "text-black/40" : "text-white/65";
  const disabledClass = isLight
    ? "disabled:cursor-not-allowed disabled:bg-black/[0.035] disabled:opacity-55"
    : "disabled:cursor-not-allowed disabled:opacity-20";

  const errorStyle = {
    borderColor: "rgba(239, 68, 68, 0.85)",
    boxShadow: "0 0 15px rgba(239, 68, 68, 0.35)",
  };

  return (
    <div className={className}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={`block text-xs font-semibold ${labelClass}`}>
          <label htmlFor={`${idPrefix}-brand`}>Marka</label>
          <button
            type="button"
            id={`${idPrefix}-brand`}
            onClick={() => setIsBrandOpen(true)}
            style={showError && isBrandInvalid ? errorStyle : undefined}
            className={`${getFieldClass(isBrandInvalid, showError, tone)} ${valueClass} flex w-full cursor-pointer items-center justify-between text-left`}
          >
            {value.brand ? (
              <span className="flex items-center gap-2.5">
                <BrandLogo brand={value.brand} className="h-5 w-5" />
                <span>{value.brand}</span>
              </span>
            ) : (
              <span className={placeholderClass}>Marka seçin</span>
            )}
            <ChevronDown className={`h-4 w-4 shrink-0 ${iconClass}`} />
          </button>

          <BrandSelectorModal
            isOpen={isBrandOpen}
            onClose={() => setIsBrandOpen(false)}
            onSelect={(brand) => update({ brand, model: "" })}
            selectedBrand={value.brand}
            tone={tone}
          />
        </div>

        {value.brand === OTHER_VEHICLE_BRAND ? (
          <label
            htmlFor={`${idPrefix}-model`}
            className={`block text-xs font-semibold ${labelClass}`}
          >
            Marka ve model
            <input
              id={`${idPrefix}-model`}
              type="text"
              value={value.model}
              onChange={(event) => update({ model: event.target.value })}
              placeholder="Örn. Saab 9-3 Sedan"
              aria-invalid={showError && isModelInvalid}
              style={showError && isModelInvalid ? errorStyle : undefined}
              className={getFieldClass(isModelInvalid, showError, tone)}
            />
          </label>
        ) : (
          <div className={`block text-xs font-semibold ${labelClass}`}>
            <label htmlFor={`${idPrefix}-model`}>Model</label>
            <button
              type="button"
              id={`${idPrefix}-model`}
              disabled={!value.brand}
              onClick={() => setIsModelOpen(true)}
              style={showError && isModelInvalid ? errorStyle : undefined}
              className={`${getFieldClass(isModelInvalid, showError, tone)} ${valueClass} ${disabledClass} flex w-full cursor-pointer items-center justify-between text-left`}
            >
              {value.model ? (
                <span className="flex items-center gap-2.5">
                  <BrandLogo brand={value.brand} className="h-5 w-5" />
                  <span>{value.model}</span>
                </span>
              ) : (
                <span className={placeholderClass}>
                  {value.brand ? "Model seçin" : "Önce marka seçin"}
                </span>
              )}
              <ChevronDown className={`h-4 w-4 shrink-0 ${iconClass}`} />
            </button>

            <ModelSelectorModal
              isOpen={isModelOpen}
              onClose={() => setIsModelOpen(false)}
              onSelect={(model, bodyType) =>
                update({ model, bodyOrChassis: `${bodyType} /` })
              }
              selectedModel={value.model}
              brand={value.brand}
              tone={tone}
            />
          </div>
        )}

        <label
          htmlFor={`${idPrefix}-year`}
          className={`block text-xs font-semibold ${labelClass}`}
        >
          Model yılı
          <input
            id={`${idPrefix}-year`}
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={value.year}
            disabled={!value.model}
            suppressHydrationWarning
            onChange={(event) =>
              update({ year: event.target.value.replace(/\D/g, "").slice(0, 4) })
            }
            placeholder={value.model ? "Örn. 2021" : "Önce model seçin"}
            aria-invalid={showError && isYearInvalid}
            style={showError && isYearInvalid ? errorStyle : undefined}
            className={`${getFieldClass(isYearInvalid, showError, tone)} ${disabledClass}`}
          />
        </label>

        <label
          htmlFor={`${idPrefix}-body`}
          className={`block text-xs font-semibold ${labelClass}`}
        >
          Kasa / versiyon
          <input
            id={`${idPrefix}-body`}
            type="text"
            value={value.bodyOrChassis}
            disabled={!value.model}
            suppressHydrationWarning
            onChange={(event) => update({ bodyOrChassis: event.target.value })}
            placeholder={value.model ? "Örn. W205 Sedan / Sport" : "Önce model seçin"}
            aria-invalid={showError && isBodyInvalid}
            style={showError && isBodyInvalid ? errorStyle : undefined}
            className={`${getFieldClass(isBodyInvalid, showError, tone)} ${disabledClass}`}
          />
        </label>
      </div>

      {showError ? (
        <p
          role="alert"
          className={`mt-3 text-xs font-semibold ${
            isLight ? "text-red-600" : "text-red-400"
          }`}
        >
          Doğru kalıbı hazırlayabilmemiz için marka, model, 4 haneli yıl ve kasa/versiyon bilgisini tamamlayın.
        </p>
      ) : (
        <p
          className={`mt-3 text-xs leading-5 ${
            isLight ? "text-black/50" : "text-muted"
          }`}
        >
          Bu bilgiler üretimden önce doğru kalıbı eşleştirmek için kullanılır.
        </p>
      )}
    </div>
  );
}
