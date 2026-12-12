import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      // Consolidate legacy channel47.dev domain onto ctrlswing.com (301 permanent).
      {
        source: "/projects/google-ads",
        has: [{ type: "host", value: "(www\\.)?channel47\\.dev" }],
        destination: "https://github.com/ctrlswing/mcps/tree/main/google-ads",
        permanent: true,
      },
      {
        source: "/newsletter",
        has: [{ type: "host", value: "(www\\.)?channel47\\.dev" }],
        destination: "https://ctrlswing.com/#newsletter",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "(www\\.)?channel47\\.dev" }],
        destination: "https://ctrlswing.com/:path*",
        permanent: true,
      },
      // Canonical apex domain redirect.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.ctrlswing.com" }],
        destination: "https://ctrlswing.com/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/loss-function",
        destination: "/loss-function/index.html",
      },
    ];
  },
};

export default nextConfig;
