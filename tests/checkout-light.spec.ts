import { test, expect, type Page } from "@playwright/test";
import {
  configureBaseline,
  fillCheckoutForm,
  isMobile,
  primeContext,
} from "./helpers";

const FORBIDDEN = [
  "premium-card",
  "input-rich",
  "btn-red-rich",
  "btn-ghost-rich",
  "bg-surface",
  "bg-surface-hover",
  "border-border",
  "text-muted",
];

async function assertLightStorefront(page: Page) {
  const ok = await page.evaluate(() => {
    const root = document.querySelector(".premium-site");
    return !!root && root.classList.contains("light-storefront");
  });
  expect(ok, ".premium-site.light-storefront bekleniyor").toBe(true);
}

/** Sayfa krem zemini — false-green sınıf assert'ini kapatır (Round 02). */
async function assertPageCanvasLight(page: Page) {
  const result = await page.evaluate(() => {
    const shell =
      document.querySelector("main .min-h-screen") ??
      document.querySelector("main > div");
    if (!shell) return { ok: false, reason: "shell-missing", lum: 0, bg: "", cls: "" };
    const cls = typeof shell.className === "string" ? shell.className : "";
    const hasCream = cls.includes("bg-[#f5f4ef]") || cls.includes("bg-[#f5f4ef]");
    const bg = getComputedStyle(shell).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    const r = m ? Number(m[1]) : 0;
    const g = m ? Number(m[2]) : 0;
    const b = m ? Number(m[3]) : 0;
    // relative luminance (sRGB approx)
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return { ok: hasCream || lum >= 200, reason: hasCream ? "class" : "luminance", lum, bg, cls };
  });
  expect(
    result.ok,
    `light canvas bekleniyor (lum=${result.lum.toFixed(1)} bg=${result.bg} cls=${result.cls})`
  ).toBe(true);
}

async function assertNoForbiddenClasses(page: Page, scope: string) {
  const hits = await page.evaluate(
    ({ forbidden, scopeSel }) => {
      const root = scopeSel
        ? document.querySelector(scopeSel)
        : document.querySelector("main") ?? document.body;
      if (!root) return ["scope-missing"];
      const found: string[] = [];
      for (const cls of forbidden) {
        if (root.querySelector(`.${cls}`)) found.push(cls);
        // className string scan for utility fragments (bg-surface without dot)
        const nodes = root.querySelectorAll("[class]");
        for (const el of nodes) {
          const cn = el.className;
          if (typeof cn !== "string") continue;
          const tokens = cn.split(/\s+/);
          if (tokens.includes(cls) && !found.includes(cls)) found.push(cls);
        }
      }
      return found;
    },
    { forbidden: FORBIDDEN, scopeSel: scope }
  );
  expect(hits, `yasak sınıflar (${scope || "main"}): ${hits.join(", ")}`).toEqual([]);
}

test.describe("Checkout + teşekkür light — AC-E5 / AC-V0–V3", () => {
  test.beforeEach(async ({ page }) => {
    await primeContext(page);
  });

  test("sepet → ödeme → teyit → teşekkür light birleşim", async ({ page }) => {
    await configureBaseline(page);

    await page.goto("/odeme", { waitUntil: "domcontentloaded" });
    await page.getByTestId("prepare-summary").waitFor({ state: "visible" });
    await assertLightStorefront(page);
    await assertPageCanvasLight(page);
    await assertNoForbiddenClasses(page, "main");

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
    const titleColor = await panel.locator("p").first().evaluate((el) => getComputedStyle(el).color);
    expect(titleColor.replace(/\s/g, "")).toMatch(/rgb\(17,\s*18,\s*20\)|rgb\(17,18,20\)/);

    for (const id of ["confirm-sent", "not-yet", "reopen-summary"] as const) {
      const btn = page.getByTestId(id);
      await expect(btn).toBeVisible();
      const box = await btn.boundingBox();
      expect(box?.height ?? 0, `${id} min-h-11`).toBeGreaterThanOrEqual(44);
    }

    await assertNoForbiddenClasses(page, '[data-testid="whatsapp-confirm-panel"]');

    await page.getByTestId("confirm-sent").click();
    await page.waitForURL(/\/tesekkurler/);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await assertLightStorefront(page);
    await assertPageCanvasLight(page);
    await assertNoForbiddenClasses(page, "main");
    await expect(page.getByRole("list", { name: "Sipariş süreci" })).toBeVisible();
  });
});
