import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/meta";
import { Page } from "@/components/Page";

export const metadata: Metadata = pageMetadata({ title: "About", share: "home" });

export default function About() {
  return (
    <Page nav="about">
      <article className="qp-prose">
        <h1>About Jackson</h1>
        <p>I buy search ads for a living and build AI tools to help me do it better.</p>
        <p>
          For the past 7 years, I’ve managed ad accounts for everything from toilet cleaners to mushroom spores. Lately, my
          time has gone into connecting that day-to-day craft with tools like Codex and Claude Code, trying to offload the
          mechanical work without giving up judgment or control.
        </p>
        <p>I started building these tools because it was fun. Turns out some are useful, too.</p>
        <p>
          If something here sparks an idea you can take back to your own accounts, great. If you’d like me to look at your
          Google or Microsoft Ads directly, you can <Link href="/work">see how I work here</Link>.
        </p>
        <p>Either way, thanks for stopping by.</p>
        <p>Jackson</p>
      </article>
    </Page>
  );
}
