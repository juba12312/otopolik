import {
  CarFrontIcon,
  DropletsIcon,
  ShieldCheckIcon,
} from "lucide-react";

const CONTAINER = "mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12";

const ITEMS = [
  {
    icon: ShieldCheckIcon,
    title: "Sipariş öncesi teyit",
    body: "Marka, model ve yıl kontrolü",
  },
  {
    icon: CarFrontIcon,
    title: "Araca özel üretim",
    body: "Seçiminize göre hazırlanan paspas seti",
  },
  {
    icon: DropletsIcon,
    title: "Kolay temizlik",
    body: "Çıkar, silkele veya suyla yıka",
  },
] as const;

export default function ShowroomTrustStrip() {
  return (
    <section className="border-y border-white/10 bg-white/[0.015]">
      <div className={CONTAINER}>
        <ul className="grid divide-white/10 sm:grid-cols-3 sm:divide-x">
          {ITEMS.map(({ icon: Icon, title, body }) => (
            <li
              key={title}
              className="flex items-center gap-4 py-7 sm:justify-center sm:px-6 sm:py-8"
            >
              <Icon
                className="h-8 w-8 shrink-0 text-[color:var(--red-hot)]"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <div>
                <b className="block text-sm font-bold text-foreground">
                  {title}
                </b>
                <span className="mt-1 block text-xs text-white/55">{body}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
