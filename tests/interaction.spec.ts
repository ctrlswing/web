import { expect, test } from "@playwright/test";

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
  for (const path of ["/work", "/work/thanks", "/work/intake"]) {
    test(`${path} has no horizontal overflow on ${name}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(scroll).toBeLessThanOrEqual(client);
      await context.close();
    });
  }
}

test("intake form submits via JSON and shows confirmation notice", async ({ page }) => {
  await page.route("**/api/intake", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  await page.goto("/work/intake");
  await page.fill("#intake-name", "Alex");
  await page.fill("#intake-email", "alex@example.com");
  await page.fill("#intake-site", "https://example.com");
  await page.fill("#intake-cid", "123-456-7890");
  await page.fill("#intake-spend", "$15k/mo Google Ads");
  await page.fill("#intake-goal", "Scale profitable non-brand search.");
  await page.getByRole("button", { name: "Send intake" }).click();
  await expect(page.getByRole("status")).toContainText("Intake received.");
});

test("subscribing replaces the field with “You’re in.” in place, and nothing below moves", async ({ page }) => {
  await page.route("**/api/subscribe", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  await page.goto("/#newsletter");
  const below = () => page.locator("#posts, footer").first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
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

test("analytics mounts and strips Stripe session_id before sending events", async ({ page }) => {
  await page.goto("/work/thanks?session_id=cs_test_123");
  await expect(page.locator('head script[src="/_vercel/insights/script.js"]')).toHaveCount(1);
  const redacted = await page.evaluate(() => {
    const vaq = (window as unknown as { vaq?: [string, unknown?][] }).vaq ?? [];
    const entry = vaq.find(([cmd]) => cmd === "beforeSend");
    const beforeSend = entry?.[1] as ((e: { type: string; url: string }) => { type: string; url: string } | null) | undefined;
    if (!beforeSend) return null;
    return {
      stripped: beforeSend({ type: "pageview", url: "https://ctrlswing.com/work/thanks?session_id=cs_test_123" })?.url,
      preserved: beforeSend({ type: "pageview", url: "https://ctrlswing.com/work?canceled=1#book" })?.url,
    };
  });
  expect(redacted).toEqual({
    stripped: "https://ctrlswing.com/work/thanks",
    preserved: "https://ctrlswing.com/work?canceled=1#book",
  });
});
