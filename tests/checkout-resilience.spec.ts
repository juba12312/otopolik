import { test, expect } from "@playwright/test";
import {
  configureBaseline,
  fillCheckoutForm,
  whatsappText,
  whatsappCount,
  collectPageErrors,
  primeContext,
  primeBlockedPopup,
} from "./helpers";

test.describe("Ödeme dayanıklılığı — negatif dallar", () => {
  test("D4: popup engellenirse net hata, yönlendirme yok, sepet dokunulmaz", async ({ page }) => {
    await primeBlockedPopup(page);
    await configureBaseline(page);
    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();

    await expect(page.getByText(/WhatsApp penceresi açılamadı/i)).toBeVisible();
    await expect(page.getByTestId("whatsapp-confirm-panel")).toHaveCount(0);
    await expect(page).toHaveURL(/\/odeme/);
    // Sepet korunur (özet hâlâ ürünü gösterir).
    await expect(page.getByRole("heading", { name: "Sipariş Özeti" })).toBeVisible();
    await expect(page.getByText("Sepetiniz boş")).toHaveCount(0);
  });

  test("B1/B3: 'Henüz değil' sepeti korur; özet veri kaybı olmadan yeniden açılır", async ({ page }) => {
    await primeContext(page);
    await configureBaseline(page);
    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();

    await expect(page.getByTestId("whatsapp-confirm-panel")).toBeVisible();
    const firstWa = await whatsappText(page, 0, "replaced");
    expect(firstWa).not.toBe("");

    // "Henüz göndermedim" → sepet ve talep korunur.
    await page.getByTestId("not-yet").click();
    await expect(page.getByTestId("not-yet-ack")).toBeVisible();
    await expect(page).toHaveURL(/\/odeme/);
    await expect(page.getByText("Sepetiniz boş")).toHaveCount(0);

    // Özeti yeniden aç → aynı içerik (veri kaybı yok).
    await page.getByTestId("reopen-summary").click();
    await expect.poll(() => whatsappCount(page)).toBeGreaterThan(1);
    const reopened = await whatsappText(page, 1, "url");
    expect(reopened).toBe(firstWa);
  });

  test("B2/E1: klavye ile 'Gönderdim' siparişi tamamlar", async ({ page }) => {
    await primeContext(page);
    await configureBaseline(page);
    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();
    await expect(page.getByTestId("whatsapp-confirm-panel")).toBeVisible();

    // Klavye ile odaklanıp Enter ile tetikle.
    await page.getByTestId("confirm-sent").focus();
    await expect(page.getByTestId("confirm-sent")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/tesekkurler/);
  });

  test("F2: zorunlu alan hatasında ilk geçersiz kontrole odaklanır", async ({ page }) => {
    const errors = collectPageErrors(page);
    await primeContext(page);
    await configureBaseline(page);
    await page.goto("/odeme", { waitUntil: "domcontentloaded" });

    // Form boşken özet hazırla → doğrulama hatası + odak ilk alana.
    await page.getByTestId("prepare-summary").click();
    await expect(page.locator("#checkout-fullName")).toBeFocused();
    // Yönlendirme yok, panel yok.
    await expect(page.getByTestId("whatsapp-confirm-panel")).toHaveCount(0);

    expect(errors, errors.join("\n")).toEqual([]);
  });
});
