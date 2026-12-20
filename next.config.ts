import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the demo UI clean for screenshots and screen recordings in development.
  devIndicators: false,
  serverExternalPackages: ["@libsql/client", "libsql"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
