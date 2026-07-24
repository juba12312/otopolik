"use client";

import type { VehicleDetails } from "@/lib/vehicle-compatibility";

type Props = {
  vehicle: VehicleDetails;
};

export default function HeroHandoffBand({ vehicle }: Props) {
  const summary = [vehicle.brand, vehicle.model, vehicle.year]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="hero-handoff-band"
      className="mb-4 rounded-xl border border-[#e3262e]/25 bg-[#e3262e]/[0.1] px-4 py-3 text-sm text-white"
    >
      <p className="font-semibold">Ana sayfadan devam ediyorsunuz</p>
      <p className="mt-1 text-white/65">
        {summary ? (
          <>
            <span className="font-medium text-white">{summary}</span>
            {" — "}
          </>
        ) : null}
        Kasa / versiyon bilgisini tamamlayın; ardından kalite ve renk adımlarına geçebilirsiniz.
      </p>
    </div>
  );
}
