// Uçtan uca testler (G2-09). Çalıştırma: önce `npm run build && npm start` (veya `npm run dev`), sonra `npm run test:e2e`.
// Uygulama .env.local'deki Supabase projesine bağlıdır; testler her çalıştırmada yeni example.com hesapları açar.
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    locale: "tr-TR",
    timezoneId: "Europe/Istanbul",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // Hazır kurulu bir Chromium kullanmak için (isteğe bağlı): PW_CHROMIUM=/yol/chrome
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
