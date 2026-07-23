// Next dev on-demand derler; ilk soğuk istekte rota derlemesi test bütçesini
// aşabiliyor. Testlerden önce huni rotalarını ısıtıp derlemeyi tetikliyoruz
// ki soğuk tam suite deterministik/yeşil koşsun.
const BASE = "http://localhost:3000";
const ROUTES = [
  "/",
  "/olusturucu?marka=BMW&model=3%20Serisi&yil=2020&kasa=F30",
  "/odeme",
  "/tesekkurler",
];

async function warm(path: string): Promise<void> {
  try {
    const res = await fetch(BASE + path, { redirect: "manual" });
    // Gövdeyi tüket ki derleme tamamlansın.
    await res.text().catch(() => "");
  } catch {
    /* sunucu henüz hazır değilse yok say */
  }
}

export default async function globalSetup(): Promise<void> {
  // Sunucunun ayağa kalkmasını bekle.
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(BASE + "/", { redirect: "manual" });
      await res.text().catch(() => "");
      if (res.status < 500) break;
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  // Tüm huni rotalarını ısıt (seri, derleme yarışı olmasın).
  for (const route of ROUTES) {
    await warm(route);
  }
}
