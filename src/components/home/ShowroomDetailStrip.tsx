import { SafeImage } from "@/components/ui/SafeImage";
import { shimmer } from "@/lib/image-placeholders";

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

const DETAILS = [
  {
    title: "EVA PETEK YÜZEY",
    body: "Kaymaz, dayanıklı, uzun ömürlü.",
    image: "/media/eva-texture.jpg",
  },
  {
    title: "KENAR İŞÇİLİĞİ",
    body: "Özel overlok dikiş ile premium görünüm.",
    image: "/media/real-eva-black-detail.jpg",
  },
  {
    title: "SABİTLEME KLİPSİ",
    body: "Araca özel klips sistemi ile %100 uyum.",
    image: "/media/eva-perfect-fit.png",
  },
  {
    title: "TOPUK PEDİ",
    body: "Sürücü bölgesinde ekstra aşınma koruması.",
    image: "/media/real-eva-red-detail.jpg",
  },
  {
    title: "KOLAY TEMİZLİK",
    body: "Su ile yıka, temizle, hemen kullan.",
    image: "/media/eva-waterproof.png",
  },
] as const;

export default function ShowroomDetailStrip() {
  return (
    <section className="py-20 sm:py-28 lg:py-32">
      <div className={CONTAINER}>
        <div className="max-w-2xl">
          <span className="section-kicker">Detaylar</span>
          <h2 className="section-title mt-5">
            DETAYI GÖRÜN.
            <br />
            FARKI HİSSEDİN.
          </h2>
          <p className="section-copy mt-4 text-white/60">
            Her paspas, gözle görülür kalite farkını gündelik kullanımda
            hissettiren detaylarla üretilir.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:mt-14 lg:grid-cols-5">
          {DETAILS.map((detail) => (
            <li
              key={detail.title}
              className="premium-card group flex flex-col overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                <SafeImage
                  src={detail.image}
                  alt={detail.title}
                  fill
                  sizes="(min-width: 1024px) 18vw, (min-width: 640px) 48vw, 100vw"
                  placeholder="blur"
                  blurDataURL={shimmer(400, 300)}
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-foreground">
                  {detail.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/60">
                  {detail.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
