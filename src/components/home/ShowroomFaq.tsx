type FaqPair = { q: string; a: string };

type Props = {
  items: FaqPair[];
};

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

export default function ShowroomFaq({ items }: Props) {
  return (
    <section id="sss" className="scroll-mt-24 py-20 sm:py-28 lg:py-32">
      <div className={CONTAINER}>
        <div className="max-w-2xl">
          <span className="section-kicker">SSS</span>
          <h2 className="section-title mt-5">
            SİPARİŞTEN ÖNCE BİLMEN GEREKENLER
          </h2>
          <p className="section-copy mt-4 text-white/60">
            Uyum, üretim ve temizlik hakkında en sık sorulan soruların kısa
            cevapları.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl space-y-3 lg:mt-14">
          {items.map((item, idx) => (
            <details
              key={idx}
              className="premium-card group rounded-2xl px-6 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold text-foreground">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-2xl font-light leading-none text-[color:var(--red-hot)] transition-transform duration-300 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-[62ch] pb-5 text-sm leading-6 text-white/60">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
