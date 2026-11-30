import type { ReactNode } from "react";
import { EdgeBlur } from "./EdgeBlur";
import { Footer } from "./Footer";
import { Nav, type NavPage } from "./Nav";

// The page shell: edge blur, rail · column · rail grid, footer.
// Pass `nav` on every page except home; its value marks the current page (null for posts).
// Content goes in a single .qp-prose child, which the system animates in on every page.
export function Page({ nav, children }: { nav?: NavPage; children: ReactNode }) {
  return (
    <div className="qp-page">
      <EdgeBlur />
      <main className="qp-main">
        <div className="qp-grid">
          {nav !== undefined && <Nav current={nav} />}
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
