import { defineConfig, devices } from "@playwright/test";

const port = 4399;

const PHONE = /celular\.spec/;
const firefox = { browserName: "firefox" as const, hasTouch: true, launchOptions: {} };
const OTHERS = [
  { name: "iPhone", use: { ...devices["iPhone 15"], launchOptions: {} } },
  { name: "iPhone deitado", testMatch: PHONE, use: { ...devices["iPhone 15 landscape"], launchOptions: {} } },
  { name: "Firefox", use: { ...firefox, viewport: { width: 412, height: 839 } } },
  { name: "Firefox deitado", testMatch: PHONE, use: { ...firefox, viewport: { width: 863, height: 360 } } },
];

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${port}/criativa/`,
    // Onde já existe um Chromium instalado, o caminho vem por variável.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: `npx astro preview --port ${port}`,
    url: `http://localhost:${port}/criativa/`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "computador",
      testIgnore: PHONE,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    { name: "celular", use: { ...devices["Pixel 7"] } },
    { name: "celular deitado", testMatch: PHONE, use: { ...devices["Pixel 7 landscape"] } },
    {
      name: "celular pequeno",
      testMatch: PHONE,
      use: { ...devices["Pixel 7"], viewport: { width: 320, height: 568 } },
    },
    // Safari e Firefox rodam com o motor de verdade. No iPhone, Chrome, Google e Brave usam o mesmo motor do Safari.
    ...(process.env.CI ? OTHERS : []),
  ],
});
