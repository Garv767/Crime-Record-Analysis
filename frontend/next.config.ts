import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/demo",
        has: [{ type: "query", key: "portfolio" }],
        destination: "/demo-media",
      },
      {
        source: "/api/:path*",
        destination: "/.netlify/functions/api/:path*",
      },
    ];
  },
};

export default nextConfig;
