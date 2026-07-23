import { calculateMatPrice, type BagSize } from "@/lib/mat-pricing";
import type { MatColor } from "@/lib/mat-colors";
import type { CartItem } from "@/lib/types";
import {
  formatVehicleLabel,
  isVehicleDetailsComplete,
  vehicleDetailsKey,
  type VehicleDetails,
} from "@/lib/vehicle-compatibility";

export const MAT_PREVIEW_IMAGES: Record<
  string,
  { src: string; kind: "real" | "digital" }
> = {
  "Gece Siyahı|Gece Siyahı": {
    src: "/media/eva-rear-black.png",
    kind: "real",
  },
};

type ConfiguredMatCartInput = {
  vehicle: VehicleDetails;
  floor: MatColor;
  edge: MatColor;
  heelPad: boolean;
  trunkMat: boolean;
  quality?: "ithal" | "yerli";
  logoCount?: number;
  bagSize?: BagSize;
};

export function getMatPreview(floor: MatColor, edge: MatColor) {
  const key = `${floor.name}|${edge.name}`;
  return (
    MAT_PREVIEW_IMAGES[key] ??
    MAT_PREVIEW_IMAGES["Gece Siyahı|Gece Siyahı"]
  );
}

export function buildConfiguredMatCartItem({
  vehicle,
  floor,
  edge,
  heelPad,
  trunkMat,
  quality = "ithal",
  logoCount = 0,
  bagSize = "none",
}: ConfiguredMatCartInput): CartItem | null {
  if (!isVehicleDetailsComplete(vehicle)) return null;

  const vehicleLabel = formatVehicleLabel(vehicle);
  const summary = [
    quality === "yerli" ? "Yerli Premium Kalite" : "İthal Kalite",
    `${floor.name} taban`,
    `${edge.name} kenar`,
    heelPad ? "Topuk pedi" : null,
    trunkMat ? "Bagaj paspası" : null,
    logoCount > 0 ? `${logoCount} Adet Logo` : null,
    bagSize !== "none" ? `${bagSize} Çanta` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    slug: `ozel-tasarim-${vehicleDetailsKey(vehicle)}-${floor.name}-${edge.name}${heelPad ? "-topuk" : ""}${trunkMat ? "-bagaj" : ""}-${quality}-${logoCount}-${bagSize}`.toLocaleLowerCase(
      "tr-TR"
    ),
    name: `Özel Tasarım EVA Paspas — ${vehicleLabel}`,
    image: getMatPreview(floor, edge).src,
    price: calculateMatPrice({ heelPad, trunkMat, quality, logoCount, bagSize }),
    color: summary,
    quantity: 1,
    configuration: {
      vehicle: vehicleLabel,
      baseColor: floor.name,
      edgeColor: edge.name,
      heelPad,
      trunkMat,
      quality,
      logoCount,
      bagSize,
    },
  };
}
