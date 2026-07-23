import { test, expect, type Page } from "@playwright/test";
import { primeContext } from "./helpers";

async function waitForOlusturucu(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await page.locator("h1").first().waitFor({ state: "visible" });
  await page.locator("#configurator-vehicle-brand").waitFor({ state: "visible" });
}

test.describe("Hero handoff bandı — AC-E5", () => {
  test.beforeEach(async ({ page }) => {
    await primeContext(page);
  });

  test("query ile band görünür, araç tamamlanınca kaybolur, çıplak URL'de yok", async ({
    page,
  }) => {
    await page.goto("/olusturucu?marka=Audi&model=A4&yil=2020");
    await waitForOlusturucu(page);

    const band = page.getByTestId("hero-handoff-band");
    await expect(band).toBeVisible();
    await expect(band).toContainText("Audi");
    await expect(band).toContainText("A4");
    await expect(band).toContainText("2020");
    if (page.viewportSize() && page.viewportSize()!.width < 1024) {
      await expect(page.getByTestId("step-1")).toHaveAttribute("aria-current", "step");
    }

    await page.locator("#configurator-vehicle-body").fill("Sedan Sport");
    await expect(band).toHaveCount(0);

    await page.goto("/olusturucu");
    await waitForOlusturucu(page);
    await expect(page.getByTestId("hero-handoff-band")).toHaveCount(0);
  });
});

test.describe("Ana sayfa huni — AC-B9", () => {
  test("hero formu oluşturucuya marka query ile yönlendirir", async ({ page }) => {
    await primeContext(page);
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");
    await page.locator("h1").first().waitFor({ state: "visible" });

    const cta = page.getByRole("button", { name: /Aracını Seç ve Tasarla/i });
    await expect(cta).toBeVisible();

    await page.getByRole("button", { name: "Marka", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Araç Markası Seçin" })).toBeVisible();
    await dialog.getByRole("button", { name: /Audi/ }).first().click();
    await cta.click();

    await expect(page).toHaveURL(/\/olusturucu\?marka=Audi/);
    await waitForOlusturucu(page);
    await expect(page.getByTestId("hero-handoff-band")).toBeVisible();
    if (page.viewportSize() && page.viewportSize()!.width < 1024) {
      await expect(page.getByTestId("step-1")).toHaveAttribute("aria-current", "step");
    }
  });
});
