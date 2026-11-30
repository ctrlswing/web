import { readFileSync } from "node:fs";
import { join } from "node:path";

// Post slugs and titles come from the content source (lib/posts.tsx), never hardcoded here.
const source = readFileSync(join(__dirname, "..", "lib", "posts.tsx"), "utf8");

export const posts = [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);

if (posts.length === 0) throw new Error("No post slugs found in lib/posts.tsx");

// Share image budget in bytes. JPEG output is about 90 to 115KB today; this leaves margin
// and stays far below the 300KB target.
export const shareImageBudget = 160 * 1024;
