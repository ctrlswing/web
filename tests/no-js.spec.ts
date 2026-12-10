import { expect, test } from "@playwright/test";

// Plain form posts, as when JavaScript is off. Each test uses its own client IP so the
// routes' in-memory rate limits never interfere. No Kit or Stripe keys are set, so the
// routes redirect before they could call either service.
test.use({ javaScriptEnabled: false });

let n = 0;
test.beforeEach(async ({ context }) => {
  n += 1;
  await context.setExtraHTTPHeaders({ "x-forwarded-for": `10.0.${Math.floor(Math.random() * 250)}.${n}` });
});

test("newsletter: valid email with no keys lands on the unavailable notice", async ({ page }) => {
  await page.goto("/#newsletter");
  await page.fill("#cs-email", "reader@example.com");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page).toHaveURL(/\/\?subscribe=unavailable#newsletter$/);
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("isn’t live yet");
});

test("newsletter: invalid email lands on the invalid state", async ({ page }) => {
  await page.goto("/#newsletter");
  // type=email blocks "not-an-email" in the browser, so post a value that passes the
  // browser check but fails the server's.
  await page.fill("#cs-email", "a@b");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page).toHaveURL(/\/\?subscribe=invalid#newsletter$/);
  await expect(page.getByRole("status")).toContainText("doesn’t look right");
});

test("work: Book and pay lands on the checkout unavailable notice", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("button", { name: /Book and pay/ }).click();
  await expect(page).toHaveURL(/\/work\?checkout=unavailable#book$/);
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Online checkout isn’t live yet");
});

test("work: ?canceled=1 shows its notice", async ({ page }) => {
  await page.goto("/work?canceled=1#book");
  await expect(page.getByRole("status")).toContainText("Checkout canceled. Nothing was charged.");
});

test("intake: valid submission with no Resend key lands on unavailable notice", async ({ page }) => {
  await page.goto("/work/intake");
  await page.fill("#intake-name", "Alex");
  await page.fill("#intake-email", "alex@example.com");
  await page.fill("#intake-site", "https://example.com");
  await page.fill("#intake-spend", "$10k/mo Google, $2k/mo Microsoft");
  await page.fill("#intake-goal", "Cut wasted Shopping spend and hold 3x ROAS.");
  await page.getByRole("button", { name: "Send intake" }).click();
  await expect(page).toHaveURL(/\/work\/intake\?intake=unavailable#form$/);
  await expect(page.getByRole("status")).toContainText("isn’t live yet");
});

test("intake: invalid email lands on the invalid notice", async ({ page }) => {
  await page.goto("/work/intake");
  await page.fill("#intake-name", "Alex");
  await page.fill("#intake-email", "a@b");
  await page.fill("#intake-site", "https://example.com");
  await page.fill("#intake-spend", "$10k/mo");
  await page.fill("#intake-goal", "Cut wasted spend.");
  await page.getByRole("button", { name: "Send intake" }).click();
  await expect(page).toHaveURL(/\/work\/intake\?intake=invalid#form$/);
  await expect(page.getByRole("status")).toContainText("valid email address");
});
