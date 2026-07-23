# OTO POLİK ana sayfa tasarım QA

## Karşılaştırma hedefi

- Source visual truth: `C:\Users\isaha\.codex\generated_images\019f8d1d-d390-73a1-b9c1-90f154c89944\call_amjWM2D08lotR2N6VdmYV9dV.png`
- Final desktop implementation: `C:\Users\isaha\Downloads\otopolik-store-master\otopolik-store-master\.claude\audits\2026-07-23-light-redesign\implementation-final-desktop-1488x1054.png`
- Final mobile implementation: `C:\Users\isaha\Downloads\otopolik-store-master\otopolik-store-master\.claude\audits\2026-07-23-light-redesign\implementation-final-mobile-390x844.png`
- Route and state: `http://localhost:3000/`, açık tema, sayfanın üstü, animasyon oynuyor, mevcut yerel sepette 1 ürün.

## Boyut ve normalizasyon

- Source pixels: `1487 x 1058`, 1x yoğunluk.
- Desktop CSS viewport: `1488 x 1054`.
- Browser-rendered implementation pixels: `1478 x 1047`, tarayıcının içerik alanı ve kaydırma çubuğu çıkarıldıktan sonraki 1x yakalama.
- Karşılaştırma için source, çok küçük olan çerçeve farkını kaldırmak amacıyla `1478 x 1047` boyutuna normalize edildi. Ölçek farkı yaklaşık yüzde 1'in altında.
- Mobile CSS viewport: `390 x 844`; yatay taşma yok.

## Birleşik görsel kanıt

- Full-view final comparison, solda source ve sağda implementation:
  `.claude\audits\2026-07-23-light-redesign\comparison-desktop-final.png`
- Odaklanmış logo, tipografi ve araç seçici karşılaştırması:
  `.claude\audits\2026-07-23-light-redesign\comparison-hero-left-final.png`
- Odaklanmış animasyon ve güven şeridi karşılaştırması:
  `.claude\audits\2026-07-23-light-redesign\comparison-media-trust-final.png`

Odak görüntüleri gerekliydi; tam görünümde logo, küçük navigasyon metinleri, form etiketleri ve ikon kalınlıkları yeterince net değerlendirilemiyordu.

## Findings

- Açık kalan P0, P1 veya P2 bulgusu yok.
- Animasyon alanı source görselden bilinçli olarak daha küçük tutuldu ve source'taki sabit otomobil görseli yerine projedeki mevcut `hero-video.mp4` kullanıldı. Bu, kullanıcının son talebidir.
- Source'taki geniş üst boşluk ve görsel-form çakışması uygulanmadı. Sayfa ritmi, kullanıcının önceki “boş boşluklar” geri bildirimi doğrultusunda daha sıkı ve responsive akış için daha güvenli tutuldu.

## Zorunlu fidelity yüzeyleri

- Fonts and typography: Inter Tight başlıklar, Inter gövde metinleri kullanılıyor. Logo 800, hero başlığı 700, navigasyon 500 ağırlığında. Türkçe karakterler doğru, mobil ve masaüstü satır kırılımları taşmıyor.
- Spacing and layout rhythm: Header, hero, araç seçici ve güven şeridi aynı yatay düzende. Masaüstünde animasyon `560 x 350`; mobilde `340 x 212.5`. `390px` genişlikte yatay taşma yok.
- Colors and visual tokens: Kırık beyaz `#f5f4ef`, beyaz yüzeyler, kömür siyahı metin ve kırmızı CTA/vurgu kullanılıyor. Kontrast ve aktif CTA durumu tutarlı.
- Image quality and asset fidelity: Mevcut yüksek çözünürlüklü hero videosu ve yerel ürün görselleri kullanılıyor. Özel çizim, emoji, sahte SVG veya placeholder görsel yok. Video poster ve oynat/duraklat kontrolü mevcut.
- Copy and content: Marka-model-yıl seçimi, araca özel üretim ve temizlik metinleri doğrulanabilir ve satış akışıyla uyumlu. Doğrulanmamış kargo veya sosyal kanıt iddiası yok.
- Icons: Lucide ikon ailesi; aynı stroke dili, hizalı dokunma alanları ve erişilebilir buton etiketleri.
- Responsiveness and accessibility: Mobil menü açılıp kapanıyor, form alanları tek sütuna iniyor, CTA en az 44px dokunma alanına sahip, video kontrolünün erişilebilir adı durumla birlikte değişiyor.

## Karşılaştırma geçmişi

### Pass 1

- [P2] Hero başlığı source'a göre gereğinden ağır görünüyordu.
- Evidence: `.claude\audits\2026-07-23-light-redesign\comparison-hero-left-pass1.png`
- Cause: Genel `.font-heading` kuralı bütün başlıklara zorla `800` ağırlık uyguluyordu.
- Fix: Zorunlu global `800` kaldırıldı; standart başlık tabanı `700`, logo `800`, navigasyon `500` olarak ayrıştırıldı.

### Pass 2 ve final

- Evidence: `.claude\audits\2026-07-23-light-redesign\comparison-hero-left-pass2.png`
- Post-fix final evidence: `.claude\audits\2026-07-23-light-redesign\comparison-desktop-final.png`
- Sonuç: Kaynak görseldeki editorial ağırlık ve hiyerarşi yakalandı; yeni P0/P1/P2 bulgusu oluşmadı.

## Çalışan etkileşimler ve teknik kontroller

- Mevcut animasyon otomatik oynuyor.
- Oynat/duraklat düğmesi videoyu iki yönde doğru değiştiriyor.
- Marka seçilmemişken ana CTA, marka seçim penceresini açıyor.
- Mobil menü açılıyor ve kapanıyor.
- Masaüstü ve mobil yakalamalarda console error veya warning yok.
- `npm run typecheck`, `npm run lint`, 61 unit test ve `npm run build` başarılı.

## Follow-up polish

- Açık kalan zorunlu düzeltme yok.

final result: passed
