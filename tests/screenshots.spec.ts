import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import {
  CONFIG_URL,
  configureBaseline,
  collectPageErrors,
  fillCheckoutForm,
  primeContext,
  stabilizeForScreenshot,
} from "./helpers";

// Görsel kanıt — 390×844 ve 1440×900. Hidrasyon tamamlanır, console/page error
// toplanır; screenshot öncesi odak temizlenir (caret-color uyumsuzluğu önlenir).
test("görsel kanıt: oluşturucu/sepet/ödeme/teyit/teşekkür", async ({ page }, testInfo) => {
  const errors = collectPageErrors(page);
  const dir = path.join("evidence", testInfo.project.name);
  fs.mkdirSync(dir, { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await primeContext(page);

  // 1) Oluşturucu (viewport, kararlı)
  await page.goto(CONFIG_URL, { waitUntil: "domcontentloaded" });
  await stabilizeForScreenshot(page);
  await page.locator("h1").first().waitFor();
  await page.screenshot({ path: path.join(dir, "01-olusturucu.png"), animations: "disabled" });

  // 2) Sepet çekmecesi
  const total = await configureBaseline(page);
  const drawer = page.getByRole("dialog", { name: "Sepet" });
  await drawer.waitFor({ state: "visible" });
  await drawer.getByText(total).first().waitFor();
  await stabilizeForScreenshot(page);
  await drawer.screenshot({ path: path.join(dir, "02-sepet.png"), animations: "disabled" });

  // 3) Ödeme (viewport, kararlı)
  await page.goto("/odeme", { waitUntil: "domcontentloaded" });
  await page.getByTestId("prepare-summary").waitFor();
  await stabilizeForScreenshot(page);
  await page.screenshot({ path: path.join(dir, "03-odeme.png"), animations: "disabled" });

  // 4) Teyit paneli
  await fillCheckoutForm(page);
  await page.getByTestId("prepare-summary").click();
  const panel = page.getByTestId("whatsapp-confirm-panel");
  await panel.waitFor({ state: "visible" });
  await stabilizeForScreenshot(page);
  const aside = page.getByRole("heading", { name: "Sipariş Özeti" }).locator("..");
  await aside.screenshot({ path: path.join(dir, "04-teyit.png"), animations: "disabled" });

  // 5) Teşekkür (viewport, kararlı)
  await page.getByTestId("confirm-sent").click();
  await page.waitForURL(/\/tesekkurler/);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await stabilizeForScreenshot(page);
  await page.screenshot({ path: path.join(dir, "05-tesekkurler.png"), animations: "disabled" });

  expect(errors, errors.join("\n")).toEqual([]);
});
