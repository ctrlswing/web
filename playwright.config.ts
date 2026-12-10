import { defineConfig } from "@playwright/test";

// Smoke tests run against a production build on a fixed port. The Kit and Stripe keys are
// forced empty (Next never overrides variables that are already set), so the tests can
// never reach Stripe or Kit, even when .env.local exists on this machine.
const PORT = 3210;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: {
      KIT_API_KEY: "",
      KIT_FORM_ID: "",
      KIT_TAG_ID: "",
      STRIPE_SECRET_KEY: "",
      STRIPE_WEBHOOK_SECRET: "",
      STRIPE_AUDIT_PRICE_ID: "",
      STRIPE_WORKING_SESSION_PRICE_ID: "",
      STRIPE_SUCCESS_URL: "",
      RESEND_API_KEY: "",
      RESEND_FROM_EMAIL: "",
      AUDIT_NOTIFY_EMAIL: "",
      AUDIT_GOOGLE_EMAIL: "",
      AUDIT_MICROSOFT_EMAIL: "",
      NEXT_PUBLIC_SITE_URL: "",
    },
  },
});
