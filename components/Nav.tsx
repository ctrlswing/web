import Link from "next/link";
import { site } from "@/lib/site";

export type NavPage = "home" | "work" | "about" | null;

// Every page except home: your name (links home), Home, Work, About.
// Left rail on desktop, a bar fixed to the top on phones.
export function Nav({ current }: { current: NavPage }) {
  const here = (page: NavPage) => (current === page ? ("page" as const) : undefined);
  return (
    <nav className="qp-nav" aria-label="Site">
      <Link className="qp-nav-site" href="/">{site.author}</Link>
      <Link href="/" aria-current={here("home")}>Home</Link>
      <Link href="/work" aria-current={here("work")}>Work</Link>
      <Link href="/about" aria-current={here("about")}>About</Link>
    </nav>
  );
}
