import type { ReactNode } from "react";
import { AutopilotArtifact } from "@/components/AutopilotArtifact";

// Posts live here (title, ISO yyyy-mm-dd date, ReactNode body).
// Posts may use Figure, Video, and Audio from "@/components/Media".
export type Post = {
  slug: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  body: ReactNode;
};

export const posts: Post[] = [
  {
    slug: "seventeen-days-on-autopilot",
    title: "Seventeen days on autopilot",
    date: "2026-12-10",
    body: (
      <>
        <p>
          I handed an autonomous agent write access to 24 products across Google and Microsoft ad accounts and let it run for
          17 days. The agent, Codex, ran on a daily schedule using a pair of{" "}
          <a href="https://github.com/ctrlswing/mcps" target="_blank" rel="noopener noreferrer">custom MCP servers</a> I built.
        </p>
        <p>
          I half-expected it to light the budget on fire. Instead, I got something more subtle. A slow decline that went
          unnoticed, mostly because stepping back had dulled my attention.
        </p>
        <p>
          Codex had the economics for every offer, including break-even ROAS targets and an explicit rule not to starve
          profitable volume. And on day-to-day maintenance, it delivered. It caught a disapproved shopping ad and appealed it,
          paused a weak test running below break-even, and fixed links pointing to broken pages. Yet when I compared
          performance to the prior period, spend fell 9.2% across accounts, revenue dropped 20%, and ROAS went from 2.42x to
          2.13x.
        </p>
        <p>The gap came down to initiative.</p>
        <p>
          On autopilot, Codex optimized for defense. When demand shifted and a campaign softened, its tidy morning reports
          gave reasonable explanations for holding, so it felt smart to agree and move on. It kept pruning what slipped, while
          fresh tests to replace that volume only happened when I stepped in to prompt them. Once I handed over a sliver of
          strategic judgment, I stopped exercising the rest of it.
        </p>
        <p>
          So I paused the daily check-ins and moved write actions back to approval-only mode. The agent still handles the
          discovery, search term mining, and anomaly spotting that drain attention. The growth bets and strategy stay with me.
        </p>
        <AutopilotArtifact />
        <p>
          Good automation shouldn’t dull your instincts. When an agent takes work off your plate, the point isn’t to step
          back. It’s to show up sharper for the decisions that still require judgment.
        </p>
      </>
    ),
  },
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
