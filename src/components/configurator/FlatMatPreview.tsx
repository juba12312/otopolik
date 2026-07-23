"use client";

import Image from "next/image";

import { ColorSwatch } from "./ColorPicker";

interface FlatMatPreviewProps {
  floor: ColorSwatch;
  edge: ColorSwatch;
  heelPad: boolean;
}

export default function FlatMatPreview({
  floor,
  edge,
  heelPad,
}: FlatMatPreviewProps) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#111214] p-3 sm:p-4"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 42%, ${floor.hex}55 0, transparent 58%)`,
      }}
    >
      <div
        className="relative h-full w-full overflow-hidden rounded-xl border-2 bg-black shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
        style={{ borderColor: edge.hex }}
      >
        <Image
          src="/media/eva-rear-black.png"
          alt="Gerçek araç içinde derin hücreli siyah EVA paspas uygulaması"
          fill
          priority
          sizes="(min-width: 1024px) 46vw, 100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 mix-blend-color transition-colors duration-300"
          style={{ backgroundColor: floor.hex, opacity: 0.48 }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1.5 transition-colors duration-300"
          style={{ backgroundColor: edge.hex }}
        />
        {heelPad && (
          <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            Topuk pedi eklendi
          </div>
        )}
      </div>

    </div>
  );
}
