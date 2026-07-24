import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { SafeImage } from "@/components/ui/SafeImage";
import { shimmer } from "@/lib/image-placeholders";

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

const VEHICLES = [
  { label: "BMW 5 SERİSİ", image: "/media/real-eva-black-detail.jpg" },
  { label: "MERCEDES C SERİSİ", image: "/media/real-eva-red-detail.jpg" },
  { label: "AUDI Q7", image: "/media/real-eva-cargo-detail.jpg" },
  { label: "VW PASSAT", image: "/media/eva_mat_pedestal.jpg" },
  { label: "TOYOTA COROLLA", image: "/media/eva-perfect-fit.png" },
  { label: "RENAULT CLIO", image: "/media/eva-rear-black.png" },
] as const;

export default function ShowroomGallery() {
  return (
    <section className="py-20 sm:py-28 lg:py-32">
      <div className={CONTAINER}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="section-kicker">Galeri</span>
            <h2 className="section-title mt-5">
              GERÇEK ARAÇLAR
              <br />
              <span className="text-[color:var(--red-hot)]">GERÇEK GÖRÜNÜM</span>
            </h2>
          </div>
          <Link
            href="/galeri"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-bold uppercase tracking-[0.14em] text-foreground transition duration-300 hover:border-[color:var(--red-hot)] hover:text-[color:var(--red-hot)]"
          >
            Tüm Galeri
            <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:mt-14 lg:grid-cols-3">
          {VEHICLES.map((vehicle) => (
            <li key={vehicle.label}>
              <Link
                href="/galeri"
                className="premium-card group relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl"
                aria-label={`${vehicle.label} — galeriyi görüntüle`}
              >
                <SafeImage
                  src={vehicle.image}
                  alt={vehicle.label}
                  fill
                  sizes="(min-width: 1024px) 32vw, 48vw"
                  placeholder="blur"
                  blurDataURL={shimmer(600, 450)}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />
                <div className="relative flex w-full items-center justify-between gap-3 p-4 sm:p-5">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-white sm:text-sm">
                    {vehicle.label}
                  </span>
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-white/70 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[color:var(--red-hot)]"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
