import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { SafeImage } from "@/components/ui/SafeImage";
import { shimmer } from "@/lib/image-placeholders";

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

const STEPS = [
  {
    no: "01",
    title: "KESİM",
    body: "Araca özel ölçü ile hassas kesim.",
    image: "/media/eva-laser-cut.png",
  },
  {
    no: "02",
    title: "KENAR DİKİMİ",
    body: "Dayanıklı overlok dikiş ile uzun ömür.",
    image: "/media/real-eva-black-detail.jpg",
  },
  {
    no: "03",
    title: "KLİPS UYGULAMA",
    body: "Araca özel klips sistemi ile tam uyum.",
    image: "/media/eva-perfect-fit.png",
  },
  {
    no: "04",
    title: "KALİTE KONTROL",
    body: "Her set detaylı kontrol edilerek paketlenir.",
    image: "/media/real-eva-cargo-detail.jpg",
  },
  {
    no: "05",
    title: "PAKETLEME",
    body: "Özenle paketlenir, sizlere ulaştırılır.",
    image: "/media/eva_mat_pedestal.jpg",
  },
] as const;

export default function ShowroomProcess() {
  return (
    <section className="py-20 sm:py-28 lg:py-32">
      <div className={CONTAINER}>
        <div className="max-w-2xl">
          <span className="section-kicker">Süreç</span>
          <h2 className="section-title mt-5">ÜRETİM SÜRECİMİZ</h2>
          <p className="section-copy mt-4 text-white/60">
            HER SET AYRI ÖLÇÜ. HER DETAY AYRI ÖZEN.
          </p>
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-14 lg:grid-cols-5">
          {STEPS.map((step) => (
            <li
              key={step.no}
              className="premium-card group flex flex-col overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                <SafeImage
                  src={step.image}
                  alt={step.title}
                  fill
                  sizes="(min-width: 1024px) 18vw, (min-width: 640px) 48vw, 100vw"
                  placeholder="blur"
                  blurDataURL={shimmer(400, 300)}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden="true"
                  className="absolute left-4 top-4 font-mono text-4xl font-bold leading-none text-white/85 [text-shadow:0_2px_12px_rgba(0,0,0,0.6)]"
                >
                  {step.no}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-foreground">
                  <span className="text-[color:var(--red-hot)]">{step.no}</span>{" "}
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center lg:mt-12">
          <Link
            href="/galeri"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-bold uppercase tracking-[0.14em] text-foreground transition duration-300 hover:border-[color:var(--red-hot)] hover:text-[color:var(--red-hot)]"
          >
            Süreci İncele
            <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
