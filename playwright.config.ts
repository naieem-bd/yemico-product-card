import { defineConfig, devices } from "@playwright/test";

// Not 3000, so the tests never meet a development server.
const PORT = 3100;

// These tests set their own window sizes, so one browser is enough.
const LAYOUT_TESTS = "layout.spec.ts";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop-chromium", use: devices["Desktop Chrome"] },
    { name: "phone-chromium", testIgnore: LAYOUT_TESTS, use: devices["Pixel 7"] },
    { name: "phone-webkit", testIgnore: LAYOUT_TESTS, use: devices["iPhone 15"] },
  ],
  webServer: {
    command: `npm run build && npm start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    // Empty rather than left out, so an address in .env.local cannot replace the bundled products.
    env: { PRODUCTS_API_URL: "" },
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
