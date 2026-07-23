import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { SafeImage } from "@/components/ui/SafeImage";
import { formatPrice } from "@/lib/format";
import { shimmer } from "@/lib/image-placeholders";
import { CATEGORY_LABELS, getFeaturedProducts } from "@/lib/products";

export default function ShowroomProducts() {
  const featuredProducts = getFeaturedProducts(3);

  return (
    <section className="blk bg-[#f5f4ef]">
      <div className="wrap">
        <div className="head rev">
          <div>
            <span className="mono text-[#e3262e]">Ürünler</span>
            <h2>İhtiyacına uygun seti seç.</h2>
          </div>
          <p>
            EVA paspas, bagaj havuzu ve araç içi düzenleyici seçeneklerini
            inceleyin.
          </p>
        </div>

        <div className="rev-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <Link
              key={product.slug}
              href="/olusturucu"
              className="rev group overflow-hidden rounded-2xl border border-black/8 bg-white transition duration-300 hover:-translate-y-1 hover:border-black/18 hover:shadow-[0_20px_50px_rgba(25,23,20,0.08)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#eeece7]">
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

              <div className="p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#e3262e]">
                  {CATEGORY_LABELS[product.category]}
                </p>
                <h3 className="mt-3 text-2xl font-bold leading-tight text-[#111214]">
                  {product.name}
                </h3>
                <div className="mt-6 flex items-end justify-between gap-4 border-t border-black/8 pt-5">
                  <div>
                    <p className="text-2xl font-bold text-[#111214]">
                      {formatPrice(product.price)}
                    </p>
                    <p className="mt-1 text-xs text-black/48">KDV dahil</p>
                  </div>
                  <span className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#111214]">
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
