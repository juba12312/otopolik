import Image from "next/image";

const FEATURES = [
  {
    eyebrow: "EVA malzeme",
    title: "Esnek ve kolay temizlenen yapı",
    body: "Günlük kullanım için hafif, suya dayanıklı ve araçtan kolayca çıkarılıp temizlenebilen yüzey.",
    image: "/media/real-eva-black-detail.jpg",
  },
  {
    eyebrow: "Derin hücreler",
    title: "Su ve kiri hücrelerde tutar",
    body: "Derin EVA cepleri su, kum ve çamurun paspas yüzeyinde dağılmasını azaltmaya yardımcı olur.",
    image: "/media/real-eva-cargo-detail.jpg",
  },
  {
    eyebrow: "Araca özel kalıp",
    title: "Üretim öncesi uyum teyidi",
    body: "Marka, model, yıl ve kasa bilgileri kontrol edilerek aracınıza uygun kalıp belirlenir.",
    image: "/media/real-eva-red-detail.jpg",
  },
] as const;

export default function ShowroomBento() {
  return (
    <section id="ozellikler" className="blk bg-white">
      <div className="wrap">
        <div className="head rev">
          <div>
            <span className="mono text-[#e3262e]">Neden OTO POLİK?</span>
            <h2>Aracın için işlevsel, günlük kullanım için pratik.</h2>
          </div>
          <p>
            Seçimden üretime kadar sade bir süreç; gerçek EVA dokusu ve araç
            bilgisine göre kalıp kontrolü.
          </p>
        </div>

        <div className="grid items-stretch gap-8 lg:grid-cols-[1.08fr_.92fr] lg:gap-12">
          <div className="rev relative min-h-[420px] overflow-hidden rounded-2xl bg-[#111] sm:min-h-[560px]">
            <Image
              src="/media/eva_mat_pedestal.jpg"
              alt="Derin hücreli OTO POLİK EVA paspas seti"
              fill
              loading="eager"
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="rev divide-y divide-black/10 border-y border-black/10">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="grid grid-cols-[84px_1fr] gap-5 py-6 sm:grid-cols-[104px_1fr] sm:py-8"
              >
                <div className="relative h-20 w-20 overflow-hidden rounded-xl bg-[#eceae4] sm:h-24 sm:w-24">
                  <Image
                    src={feature.image}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#e3262e]">
                    {feature.eyebrow}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#111214]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-black/58">
                    {feature.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
