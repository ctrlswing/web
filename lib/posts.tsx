import type { ReactNode } from "react";
import { Audio, Figure, Video } from "@/components/Media";

// SAMPLE POSTS: placeholder titles and text so the layout can be judged.
// Replace with real posts (or swap this file for MDX) before launch.
export type Post = {
  slug: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  body: ReactNode;
};

const placeholder = (
  <>
    <p>This is a sample post. The real one will be short, ten paragraphs or less, and may include video, images, or audio.</p>
    <p>
      Open <a href="/posts/dry-runs-before-every-mutation">Dry runs before every mutation</a> to see every element a post
      can use.
    </p>
  </>
);

export const posts: Post[] = [
  {
    slug: "dry-runs-before-every-mutation",
    title: "Dry runs before every mutation",
    date: "2026-11-24",
    body: (
      <>
        <p>
          The first time I let an agent touch a live Google Ads account, it paused the wrong campaign. Nothing broke for long,
          but it taught me the rule I now build around: <em>nothing changes until you have seen what would change.</em>
        </p>
        <p>
          Every write in the <a href="https://github.com/ctrlswing/mcps/tree/main/google-ads">Google Ads MCP</a> runs as a
          dry run first. The agent gets back a plain list of what it is about to do, and a person or a second check approves
          it.
        </p>
        <Figure alt="A dry-run diff of three budget changes" caption="A dry run reads like a diff. Three budgets, before and after." />
        <h2>What a dry run returns</h2>
        <p>Three things, always in the same order:</p>
        <ol>
          <li>The resources it will touch, by name and ID.</li>
          <li>The fields that change, old value next to new.</li>
          <li>Anything it refused to do, and why.</li>
        </ol>
        <pre className="qp-codeblock" tabIndex={0} role="region" aria-label="Code example">
          <span className="c">{"// Ask for the change, get the plan back"}</span>
          {"\n"}
          <span className="k">const</span> plan <span className="p">=</span> {"await ads.mutate(ops, { dryRun: "}
          <span className="k">true</span>
          {" })\n"}
          <span className="hl">{"if (plan.refused.length) return plan"}</span>
          <span className="k">return</span> {"ads.mutate(ops)"}
        </pre>
        <p>
          It is slower by a few seconds. That is the point. Paid search punishes speed without review, and the busywork worth
          automating is rarely urgent.
        </p>
        <Video title="Walking through a dry run" caption="Two minutes, start to finish, on a test account." />
        <blockquote>
          <p>If the agent cannot explain the change in one line, it should not make it.</p>
        </blockquote>
        <Audio title="Voice note on approvals" caption="A short voice note on who should approve what." />
        <p>
          If you want this running on your own accounts, <a href="mailto:jackson@ctrlswing.com">email me</a>.
        </p>
      </>
    ),
  },
  { slug: "teaching-an-agent-to-write-gaql", title: "Teaching an agent to write GAQL", date: "2026-10-08", body: placeholder },
  { slug: "bing-shopping-feeds-explained", title: "Bing Shopping feeds, explained plainly", date: "2026-08-19", body: placeholder },
  { slug: "why-we-sold-fungushead", title: "Why we sold Fungushead", date: "2026-05-02", body: placeholder },
  { slug: "ten-years-of-paid-acquisition", title: "Ten years of paid acquisition", date: "2025-12-15", body: placeholder },
  { slug: "what-mushrooms-taught-me-about-ecommerce", title: "What mushrooms taught me about ecommerce", date: "2025-09-03", body: placeholder },
  { slug: "bikepacking-japan", title: "Bikepacking Japan", date: "2025-04-21", body: placeholder },
];

export const sortedPosts = () => [...posts].sort((a, b) => b.date.localeCompare(a.date));

export function postsByYear() {
  const groups = new Map<string, Post[]>();
  for (const p of sortedPosts()) {
    const y = p.date.slice(0, 4);
    groups.set(y, [...(groups.get(y) ?? []), p]);
  }
  return [...groups.entries()];
}

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

// Dates in words: "November 24, 2026". Parsed as UTC so the day never shifts.
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
