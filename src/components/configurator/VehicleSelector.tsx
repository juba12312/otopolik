"use client";

import VehicleDetailsFields from "@/components/VehicleDetailsFields";
import {
  isVehicleDetailsComplete,
  type VehicleDetails,
} from "@/lib/vehicle-compatibility";
import VehicleMatchInput from "./VehicleMatchInput";

type Props = {
  value: VehicleDetails;
  onChange: (next: VehicleDetails) => void;
  aiEnabled: boolean;
  showError?: boolean;
};

export default function VehicleSelector({
  value,
  onChange,
  aiEnabled,
  showError = false,
}: Props) {
  const complete = isVehicleDetailsComplete(value);

  return (
    <section aria-labelledby="configurator-vehicle-title">
      <h2
        id="configurator-vehicle-title"
        className="mb-6 flex items-center gap-3 font-heading text-2xl font-bold text-[#111214]"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e3262e] text-xs font-bold text-white">
          01
        </span>
        Aracınızı Seçin
      </h2>

      {aiEnabled ? (
        <VehicleMatchInput
          onResolved={(candidate) =>
            onChange({
              ...value,
              brand: candidate.brand,
              model: candidate.model,
              year: candidate.year ?? "",
              bodyOrChassis: candidate.bodyType,
            })
          }
        />
      ) : null}

      <VehicleDetailsFields
        value={value}
        onChange={onChange}
        idPrefix="configurator-vehicle"
        showError={showError}
        className="mt-4"
        tone="light"
      />

      <p
        aria-live="polite"
        className="mt-3 text-xs font-medium text-black/50"
      >
        {complete
          ? "Araç bilgileri tamamlandı. Şimdi taban ve kenar rengini belirleyin."
          : "Devam etmek için marka, model, model yılı ve kasa/versiyon bilgisini tamamlayın."}
      </p>
    </section>
  );
}
