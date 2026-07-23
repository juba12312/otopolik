import { defineConfig, devices } from "@playwright/test";

// CI: `next dev` Windows'ta SIGTERM sonrası asılı kalabiliyor; production sunucusu
// temiz kapanır ve cold Playwright teardown deterministik olur.
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Tek paylaşılan dev sunucusu on-demand derler; paralel worker'lar derleyiciyi
  // boğuyor. Seri çalıştırma her rotayı bir kez derletip önbelleğe alır.
  workers: 1,
  reporter: "line",
  // Next dev ilk istekte rota derler; soğuk derleme paylaşılan bütçeyi aşabilir.
  // globalSetup rotaları önceden ısıtır, deterministik beklemeler kalanı kapatır.
  globalSetup: "./tests/global-setup.ts",
  timeout: 120 * 1000,
  expect: { timeout: 15 * 1000 },
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    navigationTimeout: 90 * 1000,
    actionTimeout: 20 * 1000,
  },
  projects: [
    {
      // Mobil öncelikli akış — trafiğin çoğu mobil.
      name: "mobile-390",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 } },
    },
    {
      // Geniş masaüstü.
      name: "desktop-1440",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: isCI
    ? {
        command: "npx next build && npx next start",
        url: "http://localhost:3000",
        reuseExistingServer: false,
        timeout: 300 * 1000,
        stdout: "pipe",
        stderr: "pipe",
        gracefulShutdown: { signal: "SIGINT", timeout: 30_000 },
      }
    : {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
        timeout: 120 * 1000,
        gracefulShutdown: { signal: "SIGINT", timeout: 15_000 },
      },
});
