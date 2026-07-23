import { test, expect } from "@playwright/test";
import {
  CONFIG_URL,
  VEHICLE_LABEL,
  configureBaseline,
  configureYerliSade,
  configureRich,
  fillCheckoutForm,
  whatsappText,
  collectPageErrors,
  primeContext,
  closeDrawer,
  parseTRY,
  readDrawerTotals,
  readDrawerSubtotal,
  readCheckoutTotals,
} from "./helpers";

/** WhatsApp metninden "Etiket: tutar" satırının sayısal değerini alır. */
function waAmount(wa: string, label: string): number {
  const m = wa.match(new RegExp(`${label}:\\s*(.+)`));
  return m ? parseTRY(m[1]) : NaN;
}

test.describe("Satış hunisi — M/S matris + WhatsApp yakalama", () => {
  test("M1 ana huni: tasarım → sepet → ödeme → WhatsApp → teyit", async ({ page }) => {
    const errors = collectPageErrors(page);
    await primeContext(page);

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1").first()).toBeVisible();

    const screenTotal = await configureBaseline(page);
    expect(screenTotal).not.toBe("");

    const drawer = page.getByRole("dialog", { name: "Sepet" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText(screenTotal);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    const summary = page.getByRole("heading", { name: "Sipariş Özeti" }).locator("..");
    await expect(page.getByText(VEHICLE_LABEL, { exact: true }).first()).toBeVisible();
    await expect(summary).toContainText(screenTotal);
    // M1 = İthal taban 3500 = ücretsiz kargo eşiği → Kargo Ücretsiz.
    await expect(summary).toContainText("Ücretsiz");

    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();

    await expect(page.getByTestId("whatsapp-confirm-panel")).toBeVisible();
    await expect(page).toHaveURL(/\/odeme/);

    const wa = await whatsappText(page);
    expect(wa).toContain(VEHICLE_LABEL);
    expect(wa).toContain("İthal Kalite");
    expect(wa).toContain(screenTotal);
    expect(wa).toMatch(/1 × .+ = .+/);
    expect(wa).not.toContain("�"); // mojibake yok
    expect(waAmount(wa, "Genel Toplam")).toBe(parseTRY(screenTotal));

    await page.getByTestId("confirm-sent").click();
    await expect(page).toHaveURL(/\/tesekkurler/);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("Sepetiniz boş")).toBeVisible();

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("M2 yerli sade → S1 ücretli kargo (99) beş yüzeyde", async ({ page }) => {
    const errors = collectPageErrors(page);
    await primeContext(page);
    const screenTotal = await configureYerliSade(page); // 2350 < 3500 eşik
    const unit = parseTRY(screenTotal);
    expect(unit).toBeLessThan(3500);
    const expectedShipping = 99;
    const expectedTotal = unit + expectedShipping;

    const drawerTotals = await readDrawerTotals(page);
    const drawerSubtotal = await readDrawerSubtotal(page);
    expect(drawerSubtotal).toBe(unit);
    expect(drawerTotals.shipping).toBe(expectedShipping);
    expect(drawerTotals.total).toBe(expectedTotal);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    const checkoutTotals = await readCheckoutTotals(page);
    expect(checkoutTotals.subtotal).toBe(unit);
    expect(checkoutTotals.shipping).toBe(expectedShipping);
    expect(checkoutTotals.total).toBe(expectedTotal);

    // Çapraz yüzey eşitliği: drawer ≡ checkout
    expect(drawerTotals.total).toBe(checkoutTotals.total);

    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();
    await expect(page.getByTestId("whatsapp-confirm-panel")).toBeVisible();

    const wa = await whatsappText(page);
    expect(wa).toContain("Yerli Kalite");
    expect(waAmount(wa, "Kargo")).toBe(expectedShipping);
    expect(waAmount(wa, "Ara Toplam")).toBe(unit);
    expect(waAmount(wa, "Genel Toplam")).toBe(expectedTotal);
    // Çapraz yüzey: checkout ≡ WA
    expect(checkoutTotals.total).toBe(waAmount(wa, "Genel Toplam"));

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("M3 zengin konfig, adet=2 → satır toplamı + WhatsApp itemization", async ({ page }) => {
    const errors = collectPageErrors(page);
    await primeContext(page);
    const screenTotal = await configureRich(page);
    const unit = parseTRY(screenTotal);
    expect(unit).toBeGreaterThan(0);

    const drawer = page.getByRole("dialog", { name: "Sepet" });
    const qty = drawer.locator("span.spec-value.w-6").first();
    await expect(qty).toHaveText("1");
    await drawer.getByRole("button", { name: /adedini artır/i }).click();
    await expect(qty).toHaveText("2");

    const lineSubtotal = unit * 2;
    const drawerSubtotal = await readDrawerSubtotal(page);
    const drawerTotals = await readDrawerTotals(page);
    expect(drawerSubtotal).toBe(lineSubtotal);
    expect(drawerTotals.shipping).toBe(0);
    expect(drawerTotals.total).toBe(lineSubtotal);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    const summary = page.getByRole("heading", { name: "Sipariş Özeti" }).locator("..");
    await expect(summary).toContainText("× 2");
    const checkoutTotals = await readCheckoutTotals(page);
    expect(checkoutTotals.subtotal).toBe(lineSubtotal);
    expect(checkoutTotals.shipping).toBe(0);
    expect(checkoutTotals.total).toBe(lineSubtotal);

    // Çapraz yüzey eşitliği: drawer ≡ checkout
    expect(drawerTotals.total).toBe(checkoutTotals.total);

    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();
    await expect(page.getByTestId("whatsapp-confirm-panel")).toBeVisible();

    const wa = await whatsappText(page);
    expect(wa).toContain("Yerli Kalite");
    expect(wa).toContain("topuk pedi");
    expect(wa).toContain("bagaj paspası");
    expect(wa).toContain("logo:2 adet");
    expect(wa).toContain("çanta:90cm");
    expect(wa).toMatch(/2 × .+ = .+/);
    expect(waAmount(wa, "Ara Toplam")).toBe(lineSubtotal);
    expect(waAmount(wa, "Genel Toplam")).toBe(lineSubtotal);
    // Çapraz yüzey: checkout ≡ WA
    expect(checkoutTotals.total).toBe(waAmount(wa, "Genel Toplam"));

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("M5 iki satırlı sepet (M1 + M3×2) → ara toplam eşitliği", async ({ page }) => {
    const errors = collectPageErrors(page);
    await primeContext(page);

    const base = parseTRY(await configureBaseline(page)); // M1, qty1
    await closeDrawer(page);
    const rich = parseTRY(await configureRich(page)); // M3, qty1 (sonra 2)

    const drawer = page.getByRole("dialog", { name: "Sepet" });
    const secondInc = drawer.getByRole("button", { name: /adedini artır/i }).nth(1);
    await secondInc.click();
    await expect(drawer.locator("span.spec-value.w-6").nth(1)).toHaveText("2");

    const expectedSubtotal = base * 1 + rich * 2;
    const drawerSubtotal = await readDrawerSubtotal(page);
    const drawerTotals = await readDrawerTotals(page);
    expect(drawerSubtotal).toBe(expectedSubtotal);
    expect(drawerTotals.shipping).toBe(0);
    expect(drawerTotals.total).toBe(expectedSubtotal);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    const checkoutTotals = await readCheckoutTotals(page);
    expect(checkoutTotals.subtotal).toBe(expectedSubtotal);
    expect(checkoutTotals.shipping).toBe(0);
    expect(checkoutTotals.total).toBe(expectedSubtotal);

    // Çapraz yüzey eşitliği: drawer ≡ checkout
    expect(drawerTotals.total).toBe(checkoutTotals.total);

    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();
    await expect(page.getByTestId("whatsapp-confirm-panel")).toBeVisible();

    const wa = await whatsappText(page);
    expect(waAmount(wa, "Ara Toplam")).toBe(expectedSubtotal);
    expect(waAmount(wa, "Genel Toplam")).toBe(expectedSubtotal);
    // Çapraz yüzey: checkout ≡ WA
    expect(checkoutTotals.total).toBe(waAmount(wa, "Genel Toplam"));

    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("sepet adedi: 9 üst sınırı (AC-A9 client)", async ({ page }) => {
    await primeContext(page);
    await configureBaseline(page);

    const drawer = page.getByRole("dialog", { name: "Sepet" });
    const inc = drawer.getByRole("button", { name: /adedini artır/i });
    const qty = drawer.locator("span.spec-value.w-6").first();

    await expect(qty).toHaveText("1");
    for (let i = 0; i < 12; i++) {
      await inc.click();
    }
    await expect(qty).toHaveText("9");
  });

  test("C4: kamuya görünür yorum/sayaç/stok baskısı yok", async ({ page }) => {
    await primeContext(page);
    const forbidden =
      /(müşteri yorum|değerlendirme puanı|\d+ ?kişi (bunu|şu an)|stokta son|son \d+ adet|\d+\s*\/\s*5 yıldız)/i;

    for (const url of ["/", CONFIG_URL, "/odeme"]) {
      await page.goto(url, { waitUntil: "domcontentloaded" });
      const body = (await page.locator("body").innerText()).toLowerCase();
      expect(forbidden.test(body)).toBe(false);
    }
  });
});
