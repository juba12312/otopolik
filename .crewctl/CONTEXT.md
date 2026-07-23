# OTO POLİK Proje Profili

## Projenin Amacı

OTO POLİK; araca özel EVA otomobil paspaslarının sergilendiği, araç bilgileriyle ürün yapılandırılabildiği, sepete eklenebildiği ve WhatsApp üzerinden sipariş özeti hazırlanabildiği Türkçe bir e-ticaret vitrini.

Müşteri akışı: (1) Ana sayfa/katalogdan oluşturucuya geçiş → (2) marka/model/yıl/kasa tipi seçimi → (3) paspas özelliklerinin yapılandırılması → (4) sepete ekleme → (5) sipariş özetinin hazırlanması → (6) kullanıcının özeti WhatsApp üzerinden kendisinin göndermesi. WhatsApp penceresinin açılması siparişin alındığı/onaylandığı anlamına gelmez.

## Teknoloji ve Mimari

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Convex bulut backend, Anthropic tabanlı isteğe bağlı yapay zekâ özellikleri, Vitest birim testleri, Playwright uçtan uca/görsel akış testleri, Vercel dağıtımı (`fra1`).

Site, Convex veya yapay zekâ yapılandırılmamış olsa bile yerel/statik yedek verilerle hatasız görüntülenebilmelidir. Bu yedek çalışma düzeni korunmalıdır.

## Temel Giriş Noktaları

- `src/app/layout.tsx`: Kök yerleşim; ayarları, SEO verisini ve ürünleri hazırlar. Sağlayıcı sırası `ConvexClientProvider → SettingsProvider → CmsProvider → CatalogProvider`.
- `src/app/page.tsx`: Ana sayfa kompozisyonu.
- `src/app/olusturucu/page.tsx`: Araç ve paspas oluşturucu sayfası. **WhatsappFloat bu sayfada render edilmez** (yalnızca diğer sayfalarda görünür).
- `src/app/odeme/`: Ödeme/checkout sayfası.
- `src/app/globals.css`: Genel tasarım sistemi, responsive düzen, görsel stiller.
- `src/proxy.ts`: Yalnızca `/admin/:path*` alanını koruyan Next.js 16 proxy/middleware katmanı.
- `convex/`: Ürün, sipariş, CMS, site ayarları ve içerik üretimi backend fonksiyonları.

Bağımsız ürün detay rotası şu anda yoktur; katalog kartları tasarım gereği oluşturucu akışına yönlenir.

## Önemli Modüller

- `src/lib/products.ts`: Statik ürün kataloğunun tek kaynağı.
- `src/lib/mat-pricing.ts`: Fiyatlandırmanın tek merkezi kaynağı; fiyatlar başka yerde çoğaltılmamalı.
- `src/components/configurator/MatConfigurator.tsx`: Araç seçimi, paspas yapılandırma, sepete ekleme akışının ana bileşeni. Mobilde `MatConfigurator.tsx:427` civarında sticky alt eylem çubuğu (`sepete ekle`, z-40) bulunur.
- `src/components/CookieConsent.tsx`: Çerez izin paneli, z-70 ile render edilir (`CookieConsent.tsx:73`) — z-40'taki sticky çubuğun **üzerinde** kalır (bkz. Bilinen Sorunlar).
- `src/lib/configurator-cart-item.ts`: Yapılandırıcı verisini sepet satırına dönüştürür.
- `src/lib/cart-store.ts`: `useSyncExternalStore` ile `otopolik-cart` anahtarında `localStorage` tabanlı istemci sepeti.
- `src/components/CartDrawer.tsx`: Sepet ve sipariş özeti arayüzü. Sipariş akışı 2 modal içerir (önceki varsayım olan 4 modal yanlıştı, canlı testle düzeltildi).
- `src/components/WhatsappFloat.tsx`: Sabit WhatsApp iletişim düğmesi; `/olusturucu`'da render edilmez, dolayısıyla o sayfada mobil sepet eylemleriyle çakışmaz.
- `src/components/home/Hero.tsx`, `src/components/home/ShowroomTrustStrip.tsx`: Ana sayfa kahraman alanı ve doğrulanabilir güven mesajları (kanıtsız sosyal ispat/yorum eklenmemeli).
- `src/lib/convex-client.ts`, `src/lib/convex-server.ts`: Convex yapılandırma kontrolü ve güvenli yedek çalışma.
- `src/lib/ai/config.ts`: Yapay zekâ anahtarları, özellik bayrakları, model yapılandırması.
- `src/lib/admin-auth.ts`: HMAC-SHA256 tabanlı `admin_session` doğrulaması.

## Bilinen UX/UI Sorunu (araştırmayla doğrulandı, henüz düzeltilmedi)

Derin UI/UX araştırması (statik kod analizi + Playwright canlı doğrulama, mobil 390×844 ve masaüstü 1440×900 ayrı ayrı test edilerek) yapıldı; bu oturumda **kaynak kod değişikliği yapılmadı** (sadece `.next` derleme önbelleği değişti), yani aşağıdaki sorun hâlâ açık:

- **Kritik**: Mobilde ilk ziyarette çerez paneli (`CookieConsent.tsx:73`, z-70) yapılandırıcının sticky alt eylem çubuğunu (`MatConfigurator.tsx:427`, z-40) kapatıyor ve "sepete ekle" eylemini engelliyor. Düzeltme: çerez panelinin z-index'i düşürülmeli veya sticky çubukla çakışmayacak konumlandırma yapılmalı.
- İki ek kritik bulgu daha tespit edildi ancak bu profile detayları aktarılamadı (özet kesildi); bir sonraki oturumda konuşma geçmişinden veya kod incelemesinden tekrar çıkarılmalı.

**Önemli metodoloji notu**: Statik kod analiziyle varılan UX/erişilebilirlik iddiaları güvenilmez olabiliyor — bu araştırmada canlı Playwright testi üç iddiayı çürüttü: (1) WhatsApp/sticky-bar çakışması yok (WhatsappFloat `/olusturucu`'da hiç render olmuyor), (2) `.section-copy` kontrast sorunu yok (~6.16:1, yeterli), (3) sipariş akışı 4 değil 2 modal içeriyor. Yeni bir UX bulgusu raporlanmadan önce mutlaka canlı ortamda (mobil + masaüstü) doğrulanmalı.

## Veri ve Davranış Kuralları

- Katalog statik kalmalı: `src/lib/products.ts`.
- Fiyatlar yalnızca `src/lib/mat-pricing.ts` içinde yönetilmeli.
- Convex eksik/erişilemez olduğunda sayfa çökmemeli.
- `server-only` işaretli modüller istemci paketine taşınmamalı.
- `convex/_generated/` elle düzenlenmemeli.
- Sepet yalnızca istemci tarafında; Convex'te sepet durumu yok.
- Aynı ürün yeniden eklenirken güncel ad/fiyat/görsel korunmalı, miktar artırılmalı.
- Ürünlerin çoğu sepete eklenmeden önce marka/model/yıl/kasa tipi ister.
- WhatsApp çıktısı "sipariş özeti/talebi" denmeli; "sipariş alındı/onaylandı" denmemeli.
- Yeni bağımlılık öncesi kullanıcı onayı alınmalı.
- `.env.local`, anahtarlar, parolalar kaynağa/loga yazılmamalı.
- İstenmeden commit/push/deploy yapılmamalı.
- EVA paspas görsellerinde düz baklava dikişi kullanılmamalı; derin 3B bal peteği/baklava biçimli havuz hücreleri gösterilmeli.

## Ortam Değişkenleri

- `NEXT_PUBLIC_CONVEX_URL`, `ANTHROPIC_API_KEY`, `AI_FEATURES_ENABLED`, `CUSTOMER_AI_UI_ENABLED`, `ADMIN_PASSWORD`, `ADMIN_SECRET` (Vercel ve Convex'te aynı olmalı). Örnek/dağıtım notları `.env.example`'da. Yer tutucu admin parolaları dağıtıma çıkmamalı.

## Kurulum, Çalıştırma, Test

`npm install`, `npm run dev` (http://localhost:3000 — aynı proje için çalışan süreç varsa yenisini başlatma), `npm run build`, `npm run lint`, `npm run typecheck`.

Doğrulama sırası: `npm run lint` → `npm run typecheck` → `npx vitest run --exclude "tests/**" --exclude "src/lib/ai/evals/**"` → arayüz değiştiyse masaüstü+mobil Playwright smoke → büyük değişikliklerde `npm run build`. `npm test` doğrudan kullanılmamalı (Vitest, `tests/` altındaki Playwright dosyalarını yanlış toplar).

İlgili testler: `src/components/WhatsappFloat.test.tsx`, `src/lib/media-assets.test.ts`, `tests/` (Playwright e2e), `.claude/skills/run-otopolik-store/driver.mjs` (smoke/ekran görüntüsü/DOM denetimi).

İlk ziyarette çerez bildirimi etkileşimi engelleyebilir — Playwright akışında önce "KABUL ET" kapatılmalı. Turbopack rotaları tembel derler; etkileşimden önce kısa hydration beklemesi gerekir.

## Üretilen Dosyalar ve Depo Hijyeni

`.next/`, `tsconfig.tsbuildinfo`, `.playwright-cli/` logları ve test ekran görüntüleri derleme/çalışma çıktısıdır, kaynak mimarinin parçası değildir ve normalde sürüm kontrolüne alınmaz. Bu çalışma kopyasında Git geçmişi yok, commit tabanlı karşılaştırma yapılamayabilir.