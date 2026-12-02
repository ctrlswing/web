import { sortedPosts } from "@/lib/posts";
import { now, profileLinks, site } from "@/lib/site";

export function GET() {
  const publishedPosts = sortedPosts();
  const lines = [
    `# ${site.name} (${site.author})`,
    "",
    `> ${site.description} Most of it turns ads into sales. Focused on ecommerce Search and Shopping across Google Ads and Microsoft Advertising (Bing Ads).`,
    "",
    "## Links",
    "",
    `- Website: ${site.url}`,
    ...profileLinks.map((l) => `- ${l.label}: ${l.href.startsWith("/") ? `${site.url}${l.href}` : l.href}`),
    `- Email: ${site.email}`,
    `- RSS: ${site.url}/rss.xml`,
    "",
    "## Now",
    "",
    ...now.map((item) => {
      const href = item.href.startsWith("/") ? `${site.url}${item.href}` : item.href;
      return `- [${item.title}](${href}): ${item.description}`;
    }),
    "",
    "## Published Open-Source Packages",
    "",
    "- @ctrlswing/google-ads-mcp (npm & Official MCP Registry `io.github.ctrlswing/google-ads-mcp`): Google Ads GAQL querying, multi-MCC routing, and dry-run safe mutations.",
    "- @ctrlswing/bing-ads-mcp (npm & Official MCP Registry `io.github.ctrlswing/bing-ads-mcp`): Microsoft Advertising campaigns, Shopping mutations, reporting, and Merchant Center feeds.",
    ...(publishedPosts.length > 0
      ? ["", "## Posts", "", ...publishedPosts.map((p) => `- [${p.title}](${site.url}/posts/${p.slug}) (${p.date})`)]
      : []),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
