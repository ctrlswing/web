# ctrlswing.com

Minimal personal site for Jackson (@ctrlswing). Next.js App Router, styled with the Quiet Page design system.

Agents (and anyone changing the design): read `AGENTS.md` first. `CLAUDE.md` points Claude to it.

## Run it

```sh
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
npm test        # Playwright smoke tests
```

Tests build the site and serve it on port 3210 with no Kit or Stripe keys, so they never call either service. On a new machine, run `npx playwright install chromium` once before `npm test`.

## Where things live

| Path | What |
| --- | --- |
| `lib/site.ts` | Link row, Now items, subscribe line. Most copy edits happen here. |
| `app/page.tsx` | Home: rail sections (intro, Now, Newsletter, Posts) |
| `app/about/page.tsx` | About Jackson |
| `lib/posts.tsx` | Posts. **Sample titles and text**, replace before launch. |
| `app/posts/[slug]/page.tsx` | Post template: title, date, body |
| `components/Nav.tsx` | Site nav (Jackson, Home, About). Every page except home. |
| `components/Media.tsx` | `Figure`, `Video` (YouTube id or file), `Audio` for posts. Leave `src` empty for a placeholder. |
| `components/SubscribeForm.tsx` | Inline signup. Posts JSON to `/api/subscribe`; works without JS too. |
| `app/api/subscribe/route.ts` | Self-hosted endpoint stub. Validates the email; storing it and sending a confirmation are TODO. |
| `app/styles/tokens.css` | Quiet Page tokens, generated from the design system. Don't hand-edit. |
| `app/styles/quiet-page.css` | Quiet Page component styles, copied unchanged from the design system. Don't hand-edit. |
| `scripts/tokens-to-css.mjs` | Regenerates `tokens.css` from the design system's `tokens.json`. |
| `app/styles/site.css` | The few site-only styles (link row, subscribe, posts list, media). |
| `public/fonts`, `licenses/` | Quiet Grotesk and Inter (both OFL), self-hosted. Nothing loads from Google. |

## Before launch

See the "Open before launch" list in `AGENTS.md`.

## Style notes

- No em dashes anywhere in the copy.
- Text links only, no icons or arrows. Links are the one color (`link`); navigation is gray.
