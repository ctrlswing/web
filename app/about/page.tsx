import type { Metadata } from "next";
import { pageMetadata } from "@/lib/meta";
import { Page } from "@/components/Page";

export const metadata: Metadata = pageMetadata({ title: "About", share: "home" });

export default function About() {
  return (
    <Page nav="about">
      <article className="qp-prose">
        <h1>About Jackson</h1>
        <p>When I was 23, I learned to ride a bike. By 26, I was flying halfway across the world to bikepack Japan.</p>
        <p>My love for learning started late, but now I can&rsquo;t get enough. Coding, mushrooms, and of course biking.</p>
        <p>
          Mushrooms got me into ecommerce. I started selling spores online with friends in college under the name Fungushead.
          My business partner and I grew it well beyond what I&rsquo;d imagined.
        </p>
        <p>
          For 10 years, I&rsquo;ve focused on paid acquisition across Google, Bing, and Meta. I&rsquo;ve run offers for
          everything from mushroom spores to toilet cleaners.
        </p>
        <p>
          After we sold Fungushead in 2026, I put that same energy into building AI tools and apps, mostly for paid acquisition
          and sometimes just for fun.
        </p>
      </article>
    </Page>
  );
}
