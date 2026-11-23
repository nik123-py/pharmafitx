import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  // Pharmafitx uses the fetch/revalidate caching model (see services/drugsetu/client.ts),
  // which suits the rate-limited DrugSetu API, so Cache Components stay off.
  cacheComponents: false,
  poweredByHeader: false,
  images: {
    // DrugSetu product photos are resized and served as WebP/AVIF by Next.js.
    remotePatterns: [new URL("https://img.drugsetu.com/product-images/**")],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400, // 31 days — catalogue photos rarely change
    // Set NEXT_IMAGE_UNOPTIMIZED=1 to serve original files (e.g. to stay inside a hosting image quota).
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "1",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
