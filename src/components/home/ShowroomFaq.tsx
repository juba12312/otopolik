type FaqPair = { q: string; a: string };

type Props = {
  items: FaqPair[];
};

export default function ShowroomFaq({ items }: Props) {
  return (
    <section className="blk bg-white" id="sss">
      <div className="wrap">
        <div className="head rev">
          <div>
            <span className="mono">SSS</span>
            <h2>Siparişten önce bilmen gerekenler.</h2>
          </div>
          <p>
            Uyum, üretim ve temizlik hakkında en sık sorulan soruların kısa
            cevapları.
          </p>
        </div>
        <div className="faq rev">
          {items.map((item, idx) => (
            <details key={idx}>
              <summary>{item.q}</summary>
              <p className="a">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
