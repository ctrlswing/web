import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@/components/Analytics";
import { KeySounds } from "@/components/KeySounds";
import { site } from "@/lib/site";
import "./styles/tokens.css";
import "./styles/quiet-page.css";
import "./styles/site.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.author} (@${site.name})`, template: `%s · ${site.author}` },
  description: site.description,
  alternates: {
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <KeySounds />
        <Analytics />
      </body>
    </html>
  );
}
