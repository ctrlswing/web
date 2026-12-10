import type { ReactNode } from "react";
import Link from "next/link";
import { Page } from "@/components/Page";
import { SubscribeForm } from "@/components/SubscribeForm";
import { postsByYear } from "@/lib/posts";
import { isExternal, now, profileLinks, subscribeLine } from "@/lib/site";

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
  isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
  ) : href.startsWith("mailto:") ? (
    <a href={href}>{children}</a>
  ) : (
    <Link href={href}>{children}</Link>
  );

type Props = { searchParams: Promise<{ subscribed?: string; subscribe?: string }> };

// Home has no Nav: the left rail holds the section labels instead.
// It reads the newsletter status that /api/subscribe sends back to people without JavaScript.
export default async function Home({ searchParams }: Props) {
  const q = await searchParams;
  const signupStatus = q.subscribed ? "subscribed" : q.subscribe;
  const postGroups = postsByYear();
  return (
    <Page>
      <div className="qp-sections">
        <Section id="intro" label="Hi, I’m Jackson." heading="h1">
          <p>I buy search ads for a living and build AI tools to help. Sometimes I write about it.</p>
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
          <SubscribeForm line={subscribeLine} status={signupStatus} />
        </Section>

        {postGroups.length > 0 && (
          <Section id="posts" label="Posts">
            {postGroups.map(([year, list]) => (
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
        )}
      </div>
    </Page>
  );
}
