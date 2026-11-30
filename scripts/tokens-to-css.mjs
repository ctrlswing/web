// Regenerates app/styles/tokens.css from the Quiet Page design system's tokens.json.
// Usage: node scripts/tokens-to-css.mjs path/to/tokens.json
import { readFileSync, writeFileSync } from "node:fs";

const src = process.argv[2];
if (!src) {
  console.error("Usage: node scripts/tokens-to-css.mjs path/to/tokens.json");
  process.exit(1);
}
const t = JSON.parse(readFileSync(src, "utf8"));
const themes = ["light", "dark"];
const value = (v, theme) => (v && typeof v === "object" ? v[theme] ?? v.light : theme === "light" ? v : undefined);
const ref = (v) => (typeof v === "string" && /^\{.+\}$/.test(v) ? `var(--${v.slice(1, -1)})` : v);

const light = [];
const dark = [];
for (const family of ["color", "spacing", "layout", "radius", "shadow", "duration"]) {
  for (const tok of t[family]?.tokens ?? []) {
    const l = value(tok.value, themes[0]);
    const d = value(tok.value, themes[1]);
    light.push(`  --${tok.name}: ${ref(l)};`);
    if (d !== undefined && d !== l) dark.push(`    --${tok.name}: ${ref(d)};`);
  }
}
for (const [k, v] of Object.entries(t.type.families)) light.push(`  --font-${k}: ${v};`);

const fonts = t.type.fonts
  .map((f) => `@font-face { font-family: "${f.family}"; src: url("/${f.file}") format("woff2"); font-weight: ${f.weight}; font-style: ${f.style ?? "normal"}; font-display: swap; }`)
  .join("\n");

const css = `/* Quiet Page tokens, generated from the design system's tokens.json. Edit the system, not this file. */
${fonts}
:root {
  color-scheme: light dark;
${light.join("\n")}
}
@media (prefers-color-scheme: dark) {
  :root {
${dark.join("\n")}
  }
}
`;
writeFileSync(new URL("../app/styles/tokens.css", import.meta.url), css);
console.log("Wrote app/styles/tokens.css");
