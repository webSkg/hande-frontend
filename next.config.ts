import type { NextConfig } from "next";

const backend = process.env.BACKEND_URL || "http://127.0.0.1:3001";

const nextConfig: NextConfig = {
  // The backend enforces the 10 MiB file limit. Include room for multipart fields.
  experimental: { proxyClientMaxBodySize: "11mb" },
  output: process.env.NEXT_STANDALONE === "1" ? "standalone" : undefined,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${backend}/api/:path*` },
      { source: "/uploads/:path*", destination: `${backend}/uploads/:path*` },
      { source: "/success-stories/:id/details", destination: `${backend}/success-stories/:id/details` },
    ];
  },
};

export default nextConfig;
