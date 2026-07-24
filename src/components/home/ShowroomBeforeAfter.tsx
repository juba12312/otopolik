"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon } from "lucide-react";

import { SafeImage } from "@/components/ui/SafeImage";
import { shimmer } from "@/lib/image-placeholders";

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

/** Sağda "SONRA" = OTOPOLİK EVA, solda "ÖNCE" = eskimiş fabrika paspası. */
const AFTER_IMAGE = "/media/eva_mat_pedestal.jpg";
const BEFORE_IMAGE = "/media/carpet-mat-set.png";

const BENEFITS = [
  "Daha şık bir iç mekan",
  "Üstün koruma",
  "Kolay temizlik",
  "Uzun ömürlü kullanım",
  "Aracınıza özel ölçü",
] as const;

const clamp = (value: number) => Math.min(100, Math.max(0, value));

export default function ShowroomBeforeAfter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const interactedRef = useRef(false);

  const setFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0) return;
    setPosition(clamp(((clientX - rect.left) / rect.width) * 100));
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    interactedRef.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setFromClientX(event.clientX);
  };

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    let next: number | null = null;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        next = position - 2;
        break;
      case "ArrowRight":
      case "ArrowUp":
        next = position + 2;
        break;
      case "PageDown":
        next = position - 10;
        break;
      case "PageUp":
        next = position + 10;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 100;
        break;
      default:
        return;
    }
    interactedRef.current = true;
    event.preventDefault();
    setPosition(clamp(next));
  };

  // Bir kereye mahsus, kaydırıcının etkileşimli olduğunu gösteren nazik ipucu.
  // prefers-reduced-motion tercih edenlerde çalışmaz.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let frame = 0;
    const start = performance.now();
    const duration = 1100;
    const tick = (now: number) => {
      if (interactedRef.current) return;
      const t = Math.min(1, (now - start) / duration);
      // 50 → 64 → 50 arası yumuşak bir salınım.
      const offset = Math.sin(t * Math.PI) * 14;
      setPosition(50 + offset);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className="py-20 sm:py-28 lg:py-32">
      <div className={CONTAINER}>
        <div className="grid items-center gap-10 lg:grid-cols-[1.12fr_.88fr] lg:gap-14">
          {/* Önce / Sonra kaydırıcı */}
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            className="relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-2xl border border-white/10 bg-surface"
          >
            {/* SONRA (temel katman) */}
            <SafeImage
              src={AFTER_IMAGE}
              alt="Sonra — OTOPOLİK EVA paspas seti"
              fill
              draggable={false}
              sizes="(min-width: 1024px) 55vw, 100vw"
              placeholder="blur"
              blurDataURL={shimmer(800, 600)}
              className="object-cover"
            />

            {/* ÖNCE (kırpılan üst katman) — hafif karartılmış/soluk */}
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <SafeImage
                src={BEFORE_IMAGE}
                alt="Önce — eskimiş fabrika paspası"
                fill
                draggable={false}
                sizes="(min-width: 1024px) 55vw, 100vw"
                placeholder="blur"
                blurDataURL={shimmer(800, 600)}
                className="object-cover [filter:grayscale(0.55)_brightness(0.72)_contrast(0.95)]"
              />
            </div>

            {/* Etiketler */}
            <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
              Önce
            </span>
            <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
              Sonra
            </span>

            {/* Ayraç + tutamaç */}
            <div
              className="pointer-events-none absolute inset-y-0"
              style={{ left: `${position}%`, transform: "translateX(-50%)" }}
            >
              <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white/85 shadow-[0_0_12px_rgba(0,0,0,0.6)]" />
              <button
                type="button"
                role="slider"
                tabIndex={0}
                aria-label="Önce ve sonra görselini karşılaştırın"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(position)}
                aria-valuetext={`Sonra görünümü %${Math.round(position)}`}
                onKeyDown={handleKeyDown}
                onPointerDown={(event) => event.stopPropagation()}
                className="pointer-events-auto absolute top-1/2 left-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border border-white/25 bg-black/70 text-white backdrop-blur-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--red-hot)] focus-visible:ring-offset-2 focus-visible:ring-offset-black motion-safe:hover:scale-105"
              >
                <span aria-hidden="true" className="text-sm font-bold tracking-tight">
                  ‹›
                </span>
              </button>
            </div>
          </div>

          {/* Fayda listesi */}
          <div>
            <span className="section-kicker">Karşılaştırma</span>
            <h2 className="section-title mt-5">KONFORUNUZU YENİDEN KEŞFEDİN</h2>
            <p className="section-copy mt-4 text-white/60">
              Kaydırıcıyı sürükleyerek fabrika paspası ile OTOPOLİK EVA
              arasındaki farkı kendiniz görün.
            </p>
            <ul className="mt-8 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[color:var(--red-hot)]/40 bg-[color:var(--red-hot)]/12">
                    <CheckIcon
                      aria-hidden="true"
                      className="h-3.5 w-3.5 text-[color:var(--red-hot)]"
                    />
                  </span>
                  <span className="text-sm text-white/85 sm:text-base">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
