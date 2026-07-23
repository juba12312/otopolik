"use client";

import Image from "next/image";
import { CartItem } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { XIcon, MinusIcon, PlusIcon } from "lucide-react";

type Props = {
  item: CartItem;
  onUpdateQuantity: (slug: string, color: string, quantity: number) => void;
  onRemove: (slug: string, color: string) => void;
  /** Kompakt mod (CartDrawer): daha küçük görsel, daha küçük butonlar */
  compact?: boolean;
  tone?: "light" | "dark";
};

export default function CartItemLine({
  item,
  onUpdateQuantity,
  onRemove,
  compact = false,
  tone = "dark",
}: Props) {
  const isLight = tone === "light";
  const buttonClass = compact
    ? "h-11 w-11 text-sm"
    : "h-11 w-11 text-lg";

  return (
    <li className={`cart-item-enter ${compact ? "flex gap-3 py-4" : "flex gap-4 py-5"}`}>
      <div
        className={`relative ${compact ? "h-20 w-20 rounded-xl" : "h-24 w-24 rounded-2xl"} shrink-0 overflow-hidden border ${
          isLight ? "border-black/10 bg-[#f8f7f3]" : "border-white/10 bg-surface-hover"
        }`}
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes={compact ? "80px" : "96px"}
          className="object-cover"
        />
      </div>

      <div className={`flex flex-1 flex-col ${compact ? "" : "justify-between"}`}>
        <div>
          <p
            className={`${compact ? "line-clamp-2 text-sm font-semibold" : "font-heading text-lg font-bold"} ${
              isLight ? "text-[#111214]" : "text-white"
            }`}
          >
            {item.name}
          </p>
          <p className={`${compact ? "text-xs" : "text-sm"} ${isLight ? "text-black/50" : "text-muted"}`}>
            Renk: {item.color}
          </p>
          {item.configuration?.vehicle ? (
            <p
              className={`${compact ? "line-clamp-2 text-[11px]" : "text-xs"} mt-1 leading-5 ${
                isLight ? "text-black/60" : "text-white/85"
              }`}
            >
              Araç: {item.configuration.vehicle}
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between">
          <div
            className={`inline-flex items-center overflow-hidden rounded-full border ${
              isLight ? "border-black/10 bg-white" : "border-white/10 bg-black/20"
            }`}
          >
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.slug, item.color, item.quantity - 1)}
              aria-label={`${item.name} adedini azalt`}
              className={`${buttonClass} inline-flex items-center justify-center font-semibold transition-colors ${
                isLight
                  ? "text-black/55 hover:bg-black/5 hover:text-[#111214]"
                  : "text-muted hover:bg-white/5 hover:text-white"
              }`}
            >
              <MinusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span
              className={`spec-value ${compact ? "w-6 text-sm" : "w-8"} text-center font-medium ${
                isLight ? "text-[#111214]" : ""
              }`}
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.slug, item.color, item.quantity + 1)}
              aria-label={`${item.name} adedini artır`}
              className={`${buttonClass} inline-flex items-center justify-center font-semibold transition-colors ${
                isLight
                  ? "text-black/55 hover:bg-black/5 hover:text-[#111214]"
                  : "text-muted hover:bg-white/5 hover:text-white"
              }`}
            >
              <PlusIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <span
            className={`spec-value ${compact ? "text-sm" : ""} font-semibold ${
              isLight ? "text-[#111214]" : "text-white"
            }`}
          >
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onRemove(item.slug, item.color)}
        aria-label="Ürünü kaldır"
        className={`flex h-11 w-11 shrink-0 items-center justify-center self-start rounded-full transition-all duration-200 hover:scale-105 ${
          isLight
            ? "text-black/45 hover:bg-[#e3262e]/10 hover:text-[#e3262e]"
            : "text-muted hover:bg-[var(--red-hot)]/10 hover:text-[var(--red-hot)]"
        }`}
      >
        <XIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </li>
  );
}
