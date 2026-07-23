import { type Page, expect } from "@playwright/test";

// Araç önceden query-string ile doldurulur → oluşturucuda vehicleComplete true.
export const CONFIG_URL = "/olusturucu?marka=BMW&model=3%20Serisi&yil=2020&kasa=F30";
export const VEHICLE_LABEL = "BMW 3 Serisi · 2020 · F30";

/** Çerez bannerını sustur + WhatsApp `window.open` çağrılarını yakala. */
export async function primeContext(page: Page) {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("otopolik_cookie_consent", "accepted");
    } catch {
      /* ignore */
    }
    const captured: { url: string; replaced: string }[] = [];
    (window as unknown as { __wa: typeof captured }).__wa = captured;
    window.open = ((url?: unknown) => {
      const rec = { url: url ? String(url) : "", replaced: "" };
      captured.push(rec);
      return {
        set opener(_v: unknown) {},
        get opener() {
          return null;
        },
        location: {
          replace: (u: string) => {
            rec.replaced = String(u);
          },
        },
        focus() {},
        close() {},
      } as unknown as Window;
    }) as typeof window.open;
  });
}

/** Popup engellenmiş senaryo: `window.open` null döner. */
export async function primeBlockedPopup(page: Page) {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("otopolik_cookie_consent", "accepted");
    } catch {
      /* ignore */
    }
    window.open = (() => null) as typeof window.open;
  });
}

export function isMobile(page: Page): boolean {
  const vs = page.viewportSize();
  return !!vs && vs.width < 1024;
}

/** tr-TR para dizesini tam sayıya çevirir ("₺14.000" / "14.000 ₺" → 14000). */
export function parseTRY(s: string): number {
  return Number(s.replace(/[^\d]/g, ""));
}

/** React hidrasyonu tamamlanana kadar bekler (screenshot / console assert öncesi). */
export async function waitForHydration(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await page.waitForFunction(() => document.readyState === "complete", undefined, {
    timeout: 30_000,
  });
  await page.waitForFunction(
    () => {
      const d = document as Document & { __nextHydrationRoot?: unknown };
      // Next.js / React kök suspenced flag — hydrasyon bitene kadar beklenir.
      return (
        typeof d.__nextHydrationRoot === "undefined" ||
        d.__nextHydrationRoot !== "suspended"
      );
    },
    undefined,
    { timeout: 30_000 },
  );
  // React 19 hydrasyon kuyruğunun boşalması için mikro görev bekletmesi.
  await page.evaluate(() => new Promise<void>((r) => queueMicrotask(r)));
  const configTotal = page.getByTestId("config-total");
  if (await configTotal.count()) {
    await configTotal.waitFor({ state: "attached" });
    await expect(configTotal).not.toHaveText("", { timeout: 15_000 });
  } else {
    await page.locator("h1").first().waitFor({ state: "visible" });
  }
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
  });
}

/** Screenshot öncesi odak temizliği — caret-color SSR↔client uyumsuzluğunu önler. */
export async function stabilizeForScreenshot(page: Page) {
  await waitForHydration(page);
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
  });
}

/** Sepet çekmecesi kargo + genel toplam (sayısal). */
export async function readDrawerTotals(page: Page): Promise<{ shipping: number; total: number }> {
  const drawer = page.getByRole("dialog", { name: "Sepet" });
  const shippingText =
    (await drawer.getByTestId("cart-shipping-value").textContent()) ?? "";
  const totalText = (await drawer.getByTestId("cart-order-total").textContent()) ?? "";
  return {
    shipping: shippingText.includes("Ücretsiz") ? 0 : parseTRY(shippingText),
    total: parseTRY(totalText),
  };
}

/** Sepet çekmecesi satır toplamlarının ara toplamı. */
export async function readDrawerSubtotal(page: Page): Promise<number> {
  const drawer = page.getByRole("dialog", { name: "Sepet" });
  const lineTexts = await drawer
    .locator("li.cart-item-enter .spec-value.font-semibold")
    .allTextContents();
  return lineTexts.reduce((sum, text) => sum + parseTRY(text), 0);
}

/** Ödeme özeti kargo + genel toplam + satır ara toplamı (sayısal). */
export async function readCheckoutTotals(
  page: Page
): Promise<{ shipping: number; total: number; subtotal: number }> {
  const summary = page.getByRole("heading", { name: "Sipariş Özeti" }).locator("..");
  await expect(summary.getByTestId("checkout-order-total")).not.toHaveText("", {
    timeout: 15_000,
  });
  await summary.locator("ul li").first().waitFor({ state: "visible", timeout: 15_000 });
  const lineTexts = await summary.locator("ul li .spec-value").allTextContents();
  const subtotal = lineTexts.reduce((sum, text) => sum + parseTRY(text), 0);
  const shippingText =
    (await summary.getByTestId("checkout-shipping-value").textContent()) ?? "";
  const totalText =
    (await summary.getByTestId("checkout-order-total").textContent()) ?? "";
  return {
    subtotal,
    shipping: shippingText.includes("Ücretsiz") ? 0 : parseTRY(shippingText),
    total: parseTRY(totalText),
  };
}

/**
 * Mobilde ilgili adımı görünür kılar; masaüstünde her şey zaten görünür.
 * Hidratasyon tamamlanana kadar tıklama etki etmeyebileceğinden, hedef kontrol
 * görünene dek deterministik olarak yeniden dener (soğuk-ilk-koşu güvenli).
 */
export async function revealStep(page: Page, step: number, waitTestId: string) {
  if (!isMobile(page)) {
    await page.getByTestId(waitTestId).waitFor({ state: "visible" });
    return;
  }
  const nav = page.getByTestId(`step-${step}`);
  await nav.waitFor({ state: "visible" });
  await expect(async () => {
    await nav.click();
    await expect(page.getByTestId(waitTestId)).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 25_000 });
}

/** Kalite seçer; hidratasyon tamamlanana dek aria-pressed doğrulanır. */
async function selectQualityYerli(page: Page) {
  const btn = page.getByTestId("quality-yerli");
  await expect(async () => {
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
  }).toPass({ timeout: 25_000 });
}

/** "Sepete Ekle": çekmece açılana (ekleme + kalıcılık tamam) dek yeniden dener. */
export async function addToCart(page: Page) {
  const drawer = page.getByRole("dialog", { name: "Sepet" });
  await expect(async () => {
    await page.getByTestId("config-add-to-cart").click();
    await expect(drawer).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 30_000 });
}

/** Çekmeceyi kapatır (bir sonraki adıma temiz geçiş için). */
export async function closeDrawer(page: Page) {
  const drawer = page.getByRole("dialog", { name: "Sepet" });
  if (await drawer.isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Sepeti kapat" }).click();
    await drawer.waitFor({ state: "hidden" });
  }
}

/** Sadece araç (İthal sade, M1) — sepete ekler, oluşturucu toplamını döndürür. */
export async function configureBaseline(page: Page): Promise<string> {
  await page.goto(CONFIG_URL, { waitUntil: "domcontentloaded" });
  await revealStep(page, 4, "config-add-to-cart");
  const total = (await page.getByTestId("config-total").textContent())?.trim() ?? "";
  await addToCart(page);
  return total;
}

/** Yerli sade (M2) — ekstrasız, ücretli kargo kolu. */
export async function configureYerliSade(page: Page): Promise<string> {
  await page.goto(CONFIG_URL, { waitUntil: "domcontentloaded" });
  await revealStep(page, 2, "quality-yerli");
  await selectQualityYerli(page);
  await revealStep(page, 4, "config-add-to-cart");
  const total = (await page.getByTestId("config-total").textContent())?.trim() ?? "";
  await addToCart(page);
  return total;
}

/** Yerli + topuk + bagaj + logo×2 + 90cm çanta (M3) — sepete ekler, toplamı döndürür. */
export async function configureRich(page: Page): Promise<string> {
  await page.goto(CONFIG_URL, { waitUntil: "domcontentloaded" });
  await revealStep(page, 2, "quality-yerli");
  await selectQualityYerli(page);
  await revealStep(page, 4, "extras-toggle");
  const bagVisible = await page
    .getByTestId("extra-bag")
    .isVisible()
    .catch(() => false);
  if (!bagVisible) {
    await page.getByTestId("extras-toggle").click();
  }
  await page.getByTestId("extra-heelpad").check();
  await page.getByTestId("extra-trunkmat").check();
  await page.getByTestId("extra-logo").selectOption("2");
  await page.getByTestId("extra-bag").selectOption("90cm");
  const total = (await page.getByTestId("config-total").textContent())?.trim() ?? "";
  await addToCart(page);
  return total;
}

/** Ödeme formunu geçerli değerlerle doldurur (form görünür = hidratasyon tamam). */
export async function fillCheckoutForm(page: Page) {
  await page.locator("#checkout-fullName").waitFor({ state: "visible" });
  await page.getByLabel(/Ad Soyad/i).fill("Ahmet Yılmaz");
  await page.getByLabel(/Telefon/i).fill("05551234567");
  await page.getByLabel(/Şehir/i).selectOption("İstanbul");
  await page.getByLabel(/İlçe/i).fill("Kadıköy");
  await page.getByLabel(/^Adres/i).fill("Test Mahallesi 123. Sokak No 5 Daire 3");
  await page.getByRole("checkbox").check();
}

/** Yakalanan WhatsApp mesaj metni (deep-link `text` parametresi, çözülmüş). */
export async function whatsappText(
  page: Page,
  index = 0,
  field: "replaced" | "url" = "replaced"
): Promise<string> {
  const raw: string = await page.evaluate(
    ([i, f]) => {
      const wa = (window as unknown as { __wa?: { url: string; replaced: string }[] }).__wa;
      return (wa?.[i]?.[f] as string) ?? "";
    },
    [index, field] as [number, "replaced" | "url"]
  );
  if (!raw) return "";
  const u = new URL(raw);
  return u.searchParams.get("text") ?? "";
}

export async function whatsappCount(page: Page): Promise<number> {
  return await page.evaluate(() => {
    const wa = (window as unknown as { __wa?: unknown[] }).__wa;
    return wa?.length ?? 0;
  });
}

/** Sayfada uygulama kaynaklı console error / pageerror toplayıcı. */
export function collectPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    // Tarayıcı seviyesinde ağ kaynağı 404'leri (uygulama hatası değil) filtrelenir.
    if (/Failed to load resource|status of 4\d\d|status of 5\d\d|favicon/i.test(text)) {
      return;
    }
    errors.push(`console: ${text}`);
  });
  return errors;
}
