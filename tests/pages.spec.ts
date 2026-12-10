import { expect, test } from "@playwright/test";
import { posts } from "./helpers";

const pages = ["/", "/about", "/work", "/work/thanks", "/work/intake", "/privacy", "/terms", ...posts.map((s) => `/posts/${s}`)];

for (const path of pages) {
  test(`page ${path} returns 200 and renders an h1`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    const h1 = page.locator("h1").first();
    await expect(h1).toBeVisible();
    await expect(h1).not.toHaveText("");
  });
}

const routes: { path: string; type: RegExp; body: RegExp }[] = [
  { path: "/sitemap.xml", type: /xml/, body: /<urlset[\s\S]*<loc>/ },
  { path: "/robots.txt", type: /text\/plain/, body: /User-agent/i },
  { path: "/rss.xml", type: /xml/, body: posts.length > 0 ? /<rss[\s\S]*<item>/ : /<rss[\s\S]*<channel>/ },
  { path: "/llms.txt", type: /text\/plain/, body: /^# /m },
];

for (const { path, type, body } of routes) {
  test(`route ${path} returns 200 with content`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(type);
    expect(await res.text()).toMatch(body);
  });
}

test("sitemap and rss list every post", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const rss = await (await request.get("/rss.xml")).text();
  for (const slug of posts) {
    expect(sitemap).toContain(`/posts/${slug}`);
    expect(rss).toContain(`/posts/${slug}`);
  }
});

test("external links open in a new tab across all pages", async ({ page }) => {
  let externalCount = 0;
  for (const path of pages) {
    await page.goto(path);
    const links = await page.locator("a[href]").evaluateAll((els) =>
      els.map((el) => ({
        href: el.getAttribute("href") ?? "",
        target: el.getAttribute("target"),
        rel: el.getAttribute("rel") ?? "",
      })),
    );
    for (const link of links) {
      if (/^https?:\/\//.test(link.href)) {
        externalCount += 1;
        expect(link.target, `${path} -> ${link.href}`).toBe("_blank");
        expect(link.rel.split(/\s+/), `${path} -> ${link.href}`).toEqual(
          expect.arrayContaining(["noopener", "noreferrer"]),
        );
      } else {
        expect(link.target, `${path} -> ${link.href}`).not.toBe("_blank");
      }
    }
  }
  expect(externalCount).toBeGreaterThan(0);
});
