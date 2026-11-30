// Site-wide copy and settings: name, links, Now items, newsletter line, booking link.
export const site = {
  name: "ctrlswing",
  url: "https://ctrlswing.com",
  author: "Jackson",
  email: "jackson@ctrlswing.com",
  description: "I build websites, software, and apps with AI.",
  // Cal.com link for booking a Working Session after checkout. Leave empty until it exists:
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
    title: "Google Ads for agents",
    description: "Safe queries and changes",
    href: "https://github.com/ctrlswing/mcps/tree/main/google-ads",
  },
  {
    title: "Bing Ads for agents",
    description: "Campaigns and Merchant Center",
    href: "https://github.com/ctrlswing/mcps/tree/main/bing-ads",
  },
  {
    title: "Work with me",
    description: "Automate your ad busywork",
    href: "/work",
  },
];

export const subscribeLine = "Short notes on paid search, ecommerce, and building with AI.";

export const isExternal = (href: string) => /^https?:\/\//.test(href);
