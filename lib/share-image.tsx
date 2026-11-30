import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

// Quiet Page ShareImage: a painting fills the 1200 × 630 frame, darkened by the scrim
// where the title sits, with the title centered in on-image white (Inter 500, 76/82).
// Colors come from the generated tokens; the paintings live in lib/og-art (from the
// design system's Share art group); Inter is the site's woff2 decompressed to TTF.

export const shareSize = { width: 1200, height: 630 };
export const shareContentType = "image/jpeg";
export type ShareArt = "home" | "posts" | "work";

async function token(name: string) {
  const css = await readFile(join(process.cwd(), "app/styles/tokens.css"), "utf8");
  const root = css.slice(css.indexOf(":root {"), css.indexOf("@media"));
  return root.match(new RegExp(`--${name}: ([^;]+);`))?.[1].trim() ?? "#000000";
}

const rgba = (hex: string, alpha: number) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

// Split a title into lines of about equal length (what text-wrap: balance does on the page).
function balance(title: string, maxChars = 22): string[] {
  const words = title.split(" ");
  const count = Math.min(3, Math.max(1, Math.ceil(title.length / maxChars)));
  if (count === 1) return [title];
  const target = title.length / count;
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && next.length > target && lines.length < count - 1 && Math.abs(next.length - target) > Math.abs(line.length - target)) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  lines.push(line);
  return lines;
}

export async function shareImage({ title, art }: { title: string; art: ShareArt }) {
  const [painting, inter, onImage, scrim] = await Promise.all([
    readFile(join(process.cwd(), "lib/og-art", `share-${art}.jpg`)),
    readFile(join(process.cwd(), "lib/og-fonts", "Inter-Medium.ttf")),
    token("on-image"),
    token("scrim"),
  ]);
  const src = `data:image/jpeg;base64,${painting.toString("base64")}`;
  const rendered = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={1200} height={630} alt="" style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            backgroundImage: `radial-gradient(ellipse 75% 60% at center, ${rgba(scrim, 0.56)} 0%, ${rgba(scrim, 0.4)} 45%, ${rgba(scrim, 0.14)} 100%)`,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: "Inter",
            fontWeight: 500,
            fontSize: 76,
            lineHeight: "82px",
            letterSpacing: "-0.015em",
            color: onImage,
            textShadow: "0 2px 6px rgba(0, 0, 0, 0.35), 0 8px 40px rgba(0, 0, 0, 0.45)",
          }}
        >
          {balance(title).map((line) => (
            <div key={line} style={{ display: "flex" }}>
              {line}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...shareSize, fonts: [{ name: "Inter", data: inter, weight: 500, style: "normal" }] },
  );
  // ImageResponse only emits PNG, which is about 1.6MB for a painting. Re-encode as JPEG
  // (quality 82) so every share image stays well under 300KB at the same 1200 × 630.
  const png = Buffer.from(await rendered.arrayBuffer());
  const jpeg = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  const headers = new Headers(rendered.headers);
  headers.set("content-type", shareContentType);
  headers.set("content-length", String(jpeg.length));
  return new Response(new Uint8Array(jpeg), { headers });
}
