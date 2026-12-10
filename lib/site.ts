// Site-wide copy and settings: name, links, Now items, newsletter line, booking link.
export const site = {
  name: "ctrlswing",
  url: "https://ctrlswing.com",
  author: "Jackson",
  email: "jackson@ctrlswing.com",
  description: "I buy search ads for a living and build AI tools to help.",
  // Cal.com link for booking a Search ads audit call after checkout. Leave empty until it exists:
  // /work/thanks then asks people to reply with two times instead.
  bookingUrl: "https://cal.com/ctrlswing/working-session",
};

export type Link = { label: string; href: string };

export const profileLinks: Link[] = [
  { label: "About", href: "/about" },
  { label: "X", href: "https://x.com/ctrlswing" },
  { label: "GitHub", href: "https://github.com/ctrlswing" },
];

export type NowItem = { title: string; description: string; href: string };

export const now: NowItem[] = [
  {
    title: "Google & Microsoft Ads MCPs",
    description: "Read-only access to live ad accounts",
    href: "https://github.com/ctrlswing/mcps",
  },
  {
    title: "Search ads audit",
    description: "How I’d fix and grow your ad accounts",
    href: "/work",
  },
];

export const subscribeLine = "Short notes on paid search, ecommerce, and building with AI.";

export const isExternal = (href: string) => /^https?:\/\//.test(href);
