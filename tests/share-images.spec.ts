import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { posts, shareImageBudget } from "./helpers";

const images = ["/opengraph-image", "/work/opengraph-image", ...posts.map((s) => `/posts/${s}/opengraph-image`)];

for (const path of images) {
  test(`share image ${path} is a 1200x630 image under budget`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toMatch(/^image\//);
    const body = await res.body();
    expect(body.length).toBeLessThan(shareImageBudget);
    const meta = await sharp(body).metadata();
    expect({ w: meta.width, h: meta.height }).toEqual({ w: 1200, h: 630 });
  });
}

test("og:image and twitter:image meta tags point at a valid image of the declared type", async ({ page, request }) => {
  const paths = ["/", "/work", ...(posts[0] ? [`/posts/${posts[0]}`] : [])];
  for (const path of paths) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    const type = await page.locator('meta[property="og:image:type"]').getAttribute("content");
    const tw = await page.locator('meta[name="twitter:image"]').getAttribute("content");
    expect(og).toBeTruthy();
    expect(tw).toBe(og);
    expect(type).toMatch(/^image\/(jpeg|png)$/);
    // The meta tags use the production origin; fetch the same path from the local server.
    const url = new URL(og!);
    const res = await request.get(url.pathname + url.search);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toBe(type);
  }
});

test("shared links show the page title alone, and every page has a share picture", async ({ page }) => {
  const paths = ["/", "/about", "/work", "/work/thanks", "/work/intake", "/privacy", "/terms", ...(posts[0] ? [`/posts/${posts[0]}`] : [])];
  for (const path of paths) {
    await page.goto(path);
    const og = await page.locator('meta[property="og:title"]').getAttribute("content");
    const tw = await page.locator('meta[name="twitter:title"]').getAttribute("content");
    expect(og, path).toBeTruthy();
    expect(og, path).not.toContain(" · ");
    expect(tw, path).toBe(og);
    expect(await page.locator('meta[property="og:image"]').count(), path).toBe(1);
  }
});
