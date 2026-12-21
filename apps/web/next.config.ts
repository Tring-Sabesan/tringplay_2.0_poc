import path from "node:path";

import type { NextConfig } from "next";

const monorepoRoot = path.join(import.meta.dirname, "../..");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactStrictMode: true,
  poweredByHeader: false,
  // Self-contained server bundle for Docker / Jenkins artifacts. Still a plain Next.js
  // server: there is no custom backend.
  output: "standalone",
  outputFileTracingRoot: monorepoRoot,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "assets-jpcust.jwpsrv.com" },
      { protocol: "https", hostname: "cdn.jwplayer.com" },
      { protocol: "https", hostname: "demo.mediacms.io" },
      { protocol: "https", hostname: "peertube.tv" },
    ],
  },
  transpilePackages: [
    "@tringplay/core",
    "@tringplay/components",
    "@tringplay/ui",
    "@tringplay/features",
    "@tringplay/providers",
    "@tringplay/hooks",
    "@tringplay/helpers",
    "@tringplay/utilities",
    "@tringplay/constants",
    "@tringplay/schemas",
    "@tringplay/types",
  ],
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  turbopack: {
    root: monorepoRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
