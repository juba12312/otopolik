"use client";

import { motion } from "framer-motion";
import { CheckIcon } from "lucide-react";

export type ColorSwatch = {
  name: string;
  hex: string;
  slug?: string;
};

type Props = {
  label: string;
  colors: readonly ColorSwatch[];
  selected: ColorSwatch;
  onSelect: (color: ColorSwatch) => void;
  step?: number;
  showHeading?: boolean;
};

export default function ColorPicker({
  label,
  colors,
  selected,
  onSelect,
  step = 2,
  showHeading = true,
}: Props) {
  return (
    <section>
      {showHeading && (
        <h2 className="mb-4 flex items-center gap-3 font-heading text-2xl font-bold text-[#111214]">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e3262e] text-xs font-bold text-white">
            0{step}
          </span>
          {label}
          <span className="ml-1 inline-flex items-center gap-2 text-sm font-normal normal-case tracking-normal text-black/65">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded-sm border border-black/20"
              style={{ backgroundColor: selected.hex }}
            />
            {selected.name}
            <span className="text-black/30">·</span>
            <span className="text-black/45">{selected.hex.toUpperCase()}</span>
          </span>
        </h2>
      )}
      <div className={`${showHeading ? "mt-4" : ""} flex flex-wrap gap-3`} role="radiogroup" aria-label={label}>
        {colors.map((c) => {
          const isActive = selected.name === c.name;
          return (
            <motion.button
              key={c.name}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={`${c.name} (${c.hex.toUpperCase()})`}
              onClick={() => onSelect(c)}
              title={`${c.name} · ${c.hex.toUpperCase()}`}
              whileHover={{
                scale: 1.08,
                boxShadow: "0 10px 24px rgba(20,18,15,0.12)",
              }}
              whileTap={{ scale: 0.92 }}
              className={`group/color relative h-12 w-12 rounded-full border-2 transition-all duration-300 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e3262e] ${
                isActive
                  ? "border-[#e3262e] shadow-[0_0_0_4px_rgba(227,38,46,0.12)]"
                  : "border-black/10 hover:border-black/30"
              }`}
              style={{
                backgroundColor: c.hex,
                borderColor: isActive
                  ? "#e3262e"
                  : "rgba(17, 18, 20, 0.12)",
              }}
            >
              {isActive && (
                <motion.span
                  initial={{ scale: 0, opacity: 0, rotate: -90 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  aria-hidden="true"
                  className={`absolute inset-0 flex items-center justify-center ${
                    ["Siyah", "Lacivert", "Bordo", "Kahve", "Antrasit"].includes(
                      c.name
                    )
                      ? "text-white"
                      : "text-black"
                  }`}
                >
                  <CheckIcon className="h-4 w-4" strokeWidth={2.5} />
                </motion.span>
              )}
              {isActive && (
                <motion.div
                  layoutId={`${label}-active-glow`}
                  className="pointer-events-none absolute -inset-1.5 rounded-full border border-[#e3262e]/35"
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
