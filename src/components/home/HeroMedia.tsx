"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Hero arka planı — 3 koyu görselin yumuşak geçişli dönüşümü.
 * ~5sn'de bir otomatik geçer, fare üzerine gelince durur, 01·02·03
 * göstergeleriyle elle geçilir. prefers-reduced-motion'da dönme yok:
 * ilk kare sabit kalır.
 */
const SLIDES = [
  "/media/hero-poster.jpg",
  "/media/eva_mat_pedestal.jpg",
  "/media/real-eva-black-detail.jpg",
] as const;

const INTERVAL = 5000;

export default function HeroMedia() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, INTERVAL);

    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SLIDES.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          fill
          priority={i === 0}
          sizes="100vw"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1200ms] ease-out ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      {/* Elle geçiş göstergesi — 01 · 02 · 03 */}
      <div className="absolute bottom-5 right-5 z-20 flex items-center gap-3 sm:bottom-6 sm:right-8">
        {SLIDES.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${i + 1}. görsele geç`}
            aria-current={i === index ? "true" : undefined}
            className={`spec-value text-[11px] font-bold tracking-[0.22em] transition-colors ${
              i === index
                ? "text-white"
                : "text-white/40 hover:text-white/75"
            }`}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
    </div>
  );
}
