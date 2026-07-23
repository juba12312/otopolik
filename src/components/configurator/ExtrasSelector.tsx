import { type BagSize, BAG_PRICES } from "@/lib/mat-pricing";
import { formatPrice } from "@/lib/format";

type Props = {
  heelPad: boolean;
  trunkMat: boolean;
  heelPadPrice: number;
  trunkMatPrice: number;
  onHeelPadChange: (value: boolean) => void;
  onTrunkMatChange: (value: boolean) => void;
  logoCount: number;
  logoPrice: number;
  onLogoCountChange: (value: number) => void;
  bagSize: BagSize;
  onBagSizeChange: (value: BagSize) => void;
};

export default function ExtrasSelector({
  heelPad,
  trunkMat,
  heelPadPrice,
  trunkMatPrice,
  onHeelPadChange,
  onTrunkMatChange,
  logoCount,
  logoPrice,
  onLogoCountChange,
  bagSize,
  onBagSizeChange,
}: Props) {
  const selectedBagPrice =
    bagSize !== "none" ? BAG_PRICES[bagSize] ?? 0 : null;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
        {/* Topuk Pedi */}
        <label
          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-4 transition-all ${
            heelPad
              ? "border-[#e3262e] bg-[#e3262e]/[0.055] shadow-[0_0_0_3px_rgba(227,38,46,0.08)]"
              : "border-black/10 bg-[#f8f7f3] hover:border-black/20"
          }`}
        >
          <span>
            <span className="block text-sm font-bold text-[#111214]">Topuk Pedi</span>
            <span className="text-xs text-black/50">Sürücü tarafına metal görünümlü koruma</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#111214]">+{formatPrice(heelPadPrice)}</span>
            <input
              type="checkbox"
              data-testid="extra-heelpad"
              checked={heelPad}
              onChange={(e) => onHeelPadChange(e.target.checked)}
              className="h-5 w-5 accent-[var(--brand-red)]"
            />
          </span>
        </label>

        {/* Bagaj Paspası */}
        <label
          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-4 transition-all ${
            trunkMat
              ? "border-[#e3262e] bg-[#e3262e]/[0.055] shadow-[0_0_0_3px_rgba(227,38,46,0.08)]"
              : "border-black/10 bg-[#f8f7f3] hover:border-black/20"
          }`}
        >
          <span>
            <span className="block text-sm font-bold text-[#111214]">Bagaj Paspası</span>
            <span className="text-xs text-black/50">Aynı renk kombinasyonuyla bagaj koruması</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#111214]">+{formatPrice(trunkMatPrice)}</span>
            <input
              type="checkbox"
              data-testid="extra-trunkmat"
              checked={trunkMat}
              onChange={(e) => onTrunkMatChange(e.target.checked)}
              className="h-5 w-5 accent-[var(--brand-red)]"
            />
          </span>
        </label>

        {/* Marka Logosu */}
        <div
          className={`flex flex-col justify-between gap-3 rounded-xl border px-4 py-4 transition-all ${
            logoCount > 0
              ? "border-[#e3262e] bg-[#e3262e]/[0.055] shadow-[0_0_0_3px_rgba(227,38,46,0.08)]"
              : "border-black/10 bg-[#f8f7f3] hover:border-black/20"
          }`}
        >
          <div>
            <span className="block text-sm font-bold text-[#111214]">Marka Logosu</span>
            <span className="text-xs text-black/50">Paspaslar için marka etiketi seçeneği</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-black/10 pt-3">
            <span className="text-sm font-semibold text-[#111214]">
              {logoCount > 0 ? `+${formatPrice(logoPrice * logoCount)}` : "Eklenmedi"}
            </span>
            <select
              value={logoCount}
              data-testid="extra-logo"
              onChange={(e) => onLogoCountChange(Number(e.target.value))}
              aria-label="Marka logosu adedi"
              className="cursor-pointer rounded-lg border border-black/10 bg-white px-2 py-2 text-xs text-[#111214] focus:border-[#e3262e] focus:outline-none focus:ring-2 focus:ring-[#e3262e]/10"
            >
              <option value={0}>İstemiyorum</option>
              <option value={1}>1 Adet (Sürücü) (+{formatPrice(logoPrice)})</option>
              <option value={2}>2 Adet (Ön İki) (+{formatPrice(logoPrice * 2)})</option>
            </select>
          </div>
        </div>

        {/* Bagaj Çantası */}
        <div
          className={`flex flex-col justify-between gap-3 rounded-xl border px-4 py-4 transition-all ${
            bagSize !== "none"
              ? "border-[#e3262e] bg-[#e3262e]/[0.055] shadow-[0_0_0_3px_rgba(227,38,46,0.08)]"
              : "border-black/10 bg-[#f8f7f3] hover:border-black/20"
          }`}
        >
          <div>
            <span className="flex items-center gap-1.5 text-sm font-bold text-[#111214]">
              Bagaj Çantası
            </span>
            <span className="text-xs text-black/50">
              Özel cırtlı düzenleyici bagaj çantası
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-black/10 pt-3">
            <span className="flex items-baseline gap-1.5 text-sm font-semibold text-[#111214]">
              {selectedBagPrice !== null ? (
                <span>+{formatPrice(selectedBagPrice)}</span>
              ) : (
                "Eklenmedi"
              )}
            </span>
            <select
              value={bagSize}
              data-testid="extra-bag"
              onChange={(e) => onBagSizeChange(e.target.value as BagSize)}
              aria-label="Bagaj çantası boyutu"
              className="cursor-pointer rounded-lg border border-black/10 bg-white px-2 py-2 text-xs text-[#111214] focus:border-[#e3262e] focus:outline-none focus:ring-2 focus:ring-[#e3262e]/10"
            >
              <option value="none">İstemiyorum</option>
              <option value="40cm">40 cm (1.850 ₺)</option>
              <option value="50cm">50 cm (2.000 ₺)</option>
              <option value="70cm">70 cm (2.250 ₺)</option>
              <option value="90cm">90 cm (2.500 ₺)</option>
            </select>
          </div>
        </div>
      </div>
  );
}
