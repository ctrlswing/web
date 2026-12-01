import { expect, test } from "@playwright/test";

test("FAQ disclosures open and close", async ({ page }) => {
  await page.goto("/work");
  const details = page.locator("details.qp-disclosure");
  expect(await details.count()).toBeGreaterThan(0);
  const first = details.first();
  await expect(first).not.toHaveAttribute("open", "");
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
  await expect(first.locator("p")).toBeVisible();
  await first.locator("summary").click();
  await expect(first).not.toHaveAttribute("open", "");
});

for (const [path, label] of [
  ["/work", "Work"],
  ["/about", "About"],
] as const) {
  test(`nav marks ${label} as the current page on ${path}`, async ({ page }) => {
    await page.goto(path);
    const current = page.locator('nav[aria-label="Site"] [aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(label);
  });
}

for (const [name, viewport] of [
  ["phone 390x844", { width: 390, height: 844 }],
  ["desktop 1440x900", { width: 1440, height: 900 }],
] as const) {
  test(`/work has no horizontal overflow on ${name}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto("/work");
    await expect(page.locator("h1")).toBeVisible();
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
    await context.close();
  });
}

test("subscribing replaces the field with “You’re in.” in place, and nothing below moves", async ({ page }) => {
  await page.route("**/api/subscribe", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  await page.goto("/#newsletter");
  const below = () => page.locator("#posts").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  // Let the page finish entering (sections rise 10px as they fade in) before measuring.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  const before = await below();
  await page.fill("#cs-email", "reader@example.com");
  await page.click(".qp-signup .qp-button");
  const done = page.locator(".qp-signup-done");
  await expect(done).toHaveText("You’re in.");
  await expect(done).toBeFocused();
  await expect(page.locator(".qp-signup")).not.toContainText("reader@example.com");
  expect(await below()).toBe(before);
});
