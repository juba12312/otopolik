import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { SafeImage } from "@/components/ui/SafeImage";
import { formatPrice } from "@/lib/format";
import { shimmer } from "@/lib/image-placeholders";
import { CATEGORY_LABELS, getFeaturedProducts } from "@/lib/products";

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

export default function ShowroomProducts() {
  const featuredProducts = getFeaturedProducts(3);

  return (
    <section id="urunler" className="scroll-mt-24 py-20 sm:py-28 lg:py-32">
      <div className={CONTAINER}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="section-kicker">Ürünler</span>
            <h2 className="section-title mt-5">İHTİYACINA UYGUN SETİ SEÇ</h2>
          </div>
          <p className="max-w-sm text-white/60">
            EVA paspas, bagaj havuzu ve araç içi düzenleyici seçeneklerini
            incele.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <Link
              key={product.slug}
              href="/olusturucu"
              className="premium-card group flex flex-col overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 100vw"
                  placeholder="blur"
                  blurDataURL={shimmer(500, 375)}
                  className="object-contain p-6 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[color:var(--red-hot)]">
                  {CATEGORY_LABELS[product.category]}
                </p>
                <h3 className="mt-3 text-2xl font-bold leading-tight text-foreground">
                  {product.name}
                </h3>
                <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {formatPrice(product.price)}
                    </p>
                    <p className="mt-1 text-xs text-white/50">KDV dahil</p>
                  </div>
                  <span className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-foreground">
                    Tasarla
                    <ArrowRightIcon
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
