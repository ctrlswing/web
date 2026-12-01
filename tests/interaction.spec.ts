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

test("subscribing shows the confirmation in place, with the address and the newest post", async ({ page }) => {
  await page.route("**/api/subscribe", (r) => r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }));
  await page.goto("/#newsletter");
  await page.fill("#cs-email", "reader@example.com");
  await page.click(".qp-signup .qp-button");
  const done = page.locator(".qp-signup-done");
  await expect(done.locator(".qp-signup-title")).toHaveText("You’re in.");
  await expect(done.locator(".qp-signup-title")).toBeFocused();
  await expect(done.locator("strong")).toHaveText("reader@example.com");
  await expect(done.locator(`a[href^="/posts/"]`)).toHaveCount(1);
  await done.getByRole("link", { name: "Change it" }).click();
  await expect(page.locator("#cs-email")).toHaveValue("reader@example.com");
  await expect(page.locator("#cs-email")).toBeFocused();
});
