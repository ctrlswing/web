import type { ReactNode } from "react";
import Link from "next/link";
import { Page } from "@/components/Page";
import { SubscribeForm } from "@/components/SubscribeForm";
import { postsByYear, sortedPosts } from "@/lib/posts";
import { isExternal, now, profileLinks, subscribeLine } from "@/lib/site";

// The newest post, offered in the signup confirmation as something to read meanwhile.
function latestPost() {
  const p = sortedPosts()[0];
  return p ? { title: p.title, href: `/posts/${p.slug}` } : undefined;
}

// A home-page section: its label in the left rail, its body in the content column.
function Section({ id, label, heading = "h2", children }: { id: string; label: string; heading?: "h1" | "h2"; children: ReactNode }) {
  const Label = heading;
  return (
    <section className="qp-section" id={id} aria-labelledby={`${id}-label`}>
      <Label className="qp-rail-label" id={`${id}-label`}>{label}</Label>
      <div className="qp-section-body">{children}</div>
    </section>
  );
}

const A = ({ href, children }: { href: string; children: ReactNode }) =>
  isExternal(href) || href.startsWith("mailto:") ? <a href={href}>{children}</a> : <Link href={href}>{children}</Link>;

type Props = { searchParams: Promise<{ subscribed?: string; subscribe?: string }> };

// Home has no Nav: the left rail holds the section labels instead.
// It reads the newsletter status that /api/subscribe sends back to people without JavaScript.
export default async function Home({ searchParams }: Props) {
  const q = await searchParams;
  const signupStatus = q.subscribed ? "subscribed" : q.subscribe;
  return (
    <Page>
      <div className="qp-sections">
        <Section id="intro" label="Hi, I’m Jackson." heading="h1">
          <p>
            I build websites, software, and apps with AI. Most of it turns ads into sales. Some of it is for fun. Here&rsquo;s
            where I write about it.
          </p>
          <p className="qp-link-row">
            {profileLinks.map((l) => (
              <A key={l.label} href={l.href}>{l.label}</A>
            ))}
          </p>
        </Section>

        <Section id="now" label="Now">
          <ul className="qp-items">
            {now.map((item) => (
              <li key={item.title}>
                <A href={item.href}>{item.title}</A>
                <span className="qp-item-desc">{item.description}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="newsletter" label="Newsletter">
          <SubscribeForm line={subscribeLine} status={signupStatus} latest={latestPost()} />
        </Section>

        <Section id="posts" label="Posts">
          {postsByYear().map(([year, list]) => (
            <div className="qp-year-group" key={year}>
              <h3 className="qp-year-label">{year}</h3>
              <ul className="qp-items">
                {list.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/posts/${p.slug}`}>{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      </div>
    </Page>
  );
}
