# AGENTS.md

Instructions for any agent working on this repo. Read all of it before changing anything. Humans: see `README.md`.

## What this is

The personal site for Jackson (@ctrlswing), ctrlswing.com. Next.js App Router, TypeScript, no CSS framework. It is styled entirely by **Quiet Page**, Jackson's design system. Every visual decision here was made on purpose; if something looks like it's missing (an icon, an underline, a header), it was removed deliberately.

## Files with rules

- `app/styles/tokens.css` is generated from the design system's `tokens.json` (`node scripts/tokens-to-css.mjs path/to/tokens.json`). `app/styles/quiet-page.css` and `lib/quiet-page.js` are copied unchanged from its `components/bundle.css` and `bundle.js`. Never edit any of the three by hand.
- `app/styles/site.css` holds the few site-only styles: tokens only, no raw colors or sizes.
- Share images (`lib/share-image.tsx`) are re-encoded to JPEG (quality 82, via `sharp`) to stay under 300KB. Paintings come from the design system's Share art group.
- Add new public pages to `app/sitemap.ts`.
- When the Privacy or Terms text changes, update the `updated` date in its `DocHeader`.
- `.env.example` names every variable the site reads. Real values live in `.env.local` and in Vercel, never in git.

## The design system is the source of truth

Quiet Page lives at https://claude.ai/artifact/5SGeJLLipFSNRDT4S1zVEE (Jackson's account). Its `README.md` is the brand book; each component has its own `README.md` and preview.

- **A change to how anything looks or behaves starts in the design system**, not in this repo. Update the system (its `tokens.json`, `components/bundle.css`, and the docs that describe the change), then bring it here: copy `bundle.css` over `app/styles/quiet-page.css` and `bundle.js` over `lib/quiet-page.js`, and run the token script if tokens changed.
- If you can't reach the design system, don't patch `quiet-page.css` or `tokens.css`. Say what needs to change in the system and stop.
- `site.css` is only for things the system genuinely doesn't cover (the subscribe form row, media placeholders). If a rule there would be useful on any Quiet Page site, it belongs in the system.

## Design rules (summary of decisions already made)

- **One page grid.** The columns are defined once on `.qp-page` and shared by the content, the left rail and the footer, so every page lines up the same way with the same 24px gutter. Don't give a page or the footer its own widths or margins.
- **One column, one size.** All content sits in a 640px column, in the same place on every page. All text is 16px on a 28px line; hierarchy comes from weight (headings 500), color and space, never size.
- **Left rail is for wayfinding.** Inner pages: the Nav (Jackson, Home, About) in the left rail, sticky; on phones it becomes a bar fixed to the top. The home page has **no Nav**; its section labels ("Hi, I’m Jackson.", Now, Newsletter, Posts) sit in the left rail instead. The right rail is only for sidenotes.
- **One color, and it means "link".** Every link inside content is `link` (ink blue), with no underline until hover. Nothing else ever uses that color. Navigation (Nav, Footer) is gray, with the current page dark. Links leaving the site look the same as internal ones.
- **No icons, arrows or separators.** No external-link arrows, no back arrows, no logos, no emoji. Rows of links are separated by space, never dots or pipes.
- **Every page enters the same way.** The entrance animation is automatic: put a page's content in a single `.qp-prose` (or `.qp-sections` on home) directly inside `.qp-grid`, and don't add animation classes. Nav, footer and edge blur never animate.
- **Footer** is Privacy and Terms only, no rule above it.
- **Edge blur** must end above the first line of content at every width, so nothing is blurred on load. Don't change its height, `page-top` or `nav-bar-height` without checking this.
- **Status in words.** After an action (checkout canceled, signup failed) show a `Notice` above the thing it's about; never color or icons.
- **Signup**: on success the row gives way, in place, to "You’re in." and nothing else, stamped in at the usual 16px (the system's one moment of play; don't add others). It's the row's height, so nothing below moves, and focus moves to it. Never guess a name from the email. The field is 38px so it shares a top and bottom with the key and its edge.
- **FAQ** uses `<details class="qp-disclosure">` inside `.qp-disclosures`: accordion rows with no rules between them (spacing alone separates the questions), a typed + / −, closed by default. Questions are never link-colored.
- **Buttons are keys** (`qp-button`): gray, with a 2px edge that lifts on hover and presses flat, and a light, playful synthesized click when pressed (never on hover or load). Never colored.
- **Share images** are the painting plus the title only, and the title must pass 3:1 over the brightest part of the painting behind it. The card's text title is the page title alone ("Work with me", not "Work with me · Jackson"): use `pageMetadata()` for every page.
- **Retired, don't bring back:** Signal (hashed colors, plates, readouts), arrow icons, the footer motto/year/plate, the italic back link.
- **Two typefaces, both self-hosted** in `public/fonts`: Quiet Grotesk (the custom text face) and Inter (headings, labels, dates, controls). Nothing loads from Google or any other server. Emphasis (`<em>`) is Quiet Grotesk Medium, never italic; there is no italic or serif.
- Text fields show focus with their border, not a ring, and stay at 16px (smaller makes iOS zoom).
- Dark mode comes from the tokens alone. Never write a color by hand.

## Copy rules

- **No em dashes**, anywhere. Use a period, comma or colon.
- First person, plain, sentence case. No exclamation marks, no emoji.
- Now items: a title, then a short fragment with no period that fits on the same line ("Safe queries and changes").
- Dates in words ("November 24, 2026"). Link the noun, never "click here".
- Posts are short (10 paragraphs or fewer) and may use `Figure`, `Video` and `Audio` from `components/Media.tsx`.

## Before you finish

1. `npm run build` passes.
2. `npm test` passes (Playwright smoke tests: builds, starts on port 3210, needs no env keys). On a new machine run `npx playwright install chromium` once first.
3. Check home, About and a post in light and dark, at desktop width and at 390px.
4. Nothing is blurred by the edge blur when a page first loads.
5. `grep -rn "—" app components lib` finds nothing.
6. Leave the repo clean: no screenshots, scratch files, logs or build output in it. `node_modules`, `.next`, `test-results` and `playwright-report` stay ignored.

## Hosting

- Vercel project `ctrlswing-web` (team ctrlswings-projects) deploys every push to `main` of github.com/ctrlswing/web. ctrlswing.com serves it; www redirects to the apex.
- Runtime variables live in Vercel (names in `.env.example`). The Stripe key is restricted to Checkout Sessions: Write. The Stripe webhook sends `checkout.session.completed` to `/api/webhooks/stripe`. The Kit form auto-confirms, so there is no double opt-in.
- After paying, buyers land on `/work/thanks`, which links to the hidden Cal.com event in `bookingUrl` (`lib/site.ts`).

## Still open

- Publish the first real post in `lib/posts.tsx`.
- Have the Privacy and Terms text reviewed.
