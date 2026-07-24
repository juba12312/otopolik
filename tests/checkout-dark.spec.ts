import { test, expect, type Page } from "@playwright/test";
import {
  configureBaseline,
  fillCheckoutForm,
  isMobile,
  primeContext,
} from "./helpers";

async function assertDarkStorefront(page: Page) {
  const result = await page.evaluate(() => {
    const root = document.querySelector(".premium-site");
    if (!root) return { ok: false, reason: "missing-premium-site" };
    if (root.classList.contains("light-storefront")) {
      return { ok: false, reason: "light-storefront-still-present" };
    }
    if (root.classList.contains("showroom-page")) {
      return { ok: false, reason: "showroom-page-still-present" };
    }
    return { ok: true, reason: "dark" };
  });
  expect(result.ok, `koyu kabuk bekleniyor (${result.reason})`).toBe(true);
}

/** Sayfa koyu zemini — açık krem canvas regressiyonunu yakalar. */
async function assertPageCanvasDark(page: Page) {
  const result = await page.evaluate(() => {
    const shell =
      document.querySelector("main .min-h-screen") ??
      document.querySelector("main > div");
    if (!shell) return { ok: false, reason: "shell-missing", lum: 0, bg: "", cls: "" };
    const cls = typeof shell.className === "string" ? shell.className : "";
    const hasCream =
      cls.includes("bg-[#f5f4ef]") || cls.includes("bg-white");
    const bg = getComputedStyle(shell).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    const r = m ? Number(m[1]) : 255;
    const g = m ? Number(m[2]) : 255;
    const b = m ? Number(m[3]) : 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // Koyu canvas: düşük luminance, krem sınıf yok
    return {
      ok: !hasCream && lum <= 80,
      reason: hasCream ? "cream-class" : "luminance",
      lum,
      bg,
      cls,
    };
  });
  expect(
    result.ok,
    `koyu canvas bekleniyor (lum=${result.lum.toFixed(1)} bg=${result.bg} cls=${result.cls} reason=${result.reason})`
  ).toBe(true);
}

test.describe("Checkout + teşekkür koyu — Faz 3", () => {
  test.beforeEach(async ({ page }) => {
    await primeContext(page);
  });

  test("sepet → ödeme → teyit → teşekkür koyu birleşim", async ({ page }) => {
    await configureBaseline(page);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    await page.getByTestId("prepare-summary").waitFor({ state: "visible" });
    await assertDarkStorefront(page);
    await assertPageCanvasDark(page);

    if (isMobile(page)) {
      const noOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
      );
      expect(noOverflow, "390px yatay taşma olmamalı").toBe(true);
      const cta = page.getByTestId("prepare-summary");
      await expect(cta).toBeVisible();
      const box = await cta.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }

    await fillCheckoutForm(page);
    await page.getByTestId("prepare-summary").click();

    const panel = page.getByTestId("whatsapp-confirm-panel");
    await expect(panel).toBeVisible();
    const panelClass = (await panel.getAttribute("class")) ?? "";
    expect(
      /e3262e|red-hot|--red/.test(panelClass),
      "teyit paneli kırmızı vurgu token'ı taşımalı"
    ).toBe(true);
    const titleColor = await panel
      .locator("p")
      .first()
      .evaluate((el) => getComputedStyle(el).color);
    // Koyu temada başlık beyaz / açık gri
    expect(titleColor.replace(/\s/g, "")).toMatch(
      /rgb\(255,\s*255,\s*255\)|rgb\(244,\s*244,\s*243\)|rgb\(242,\s*242,\s*240\)/
    );

    for (const id of ["confirm-sent", "not-yet", "reopen-summary"] as const) {
      const btn = page.getByTestId(id);
      await expect(btn).toBeVisible();
      const box = await btn.boundingBox();
      expect(box?.height ?? 0, `${id} min-h-11`).toBeGreaterThanOrEqual(44);
    }

    await page.getByTestId("confirm-sent").click();
    await page.waitForURL(/\/tesekkurler/);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await assertDarkStorefront(page);
    await assertPageCanvasDark(page);
    await expect(page.getByRole("list", { name: "Sipariş süreci" })).toBeVisible();
  });
});
