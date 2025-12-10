// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Uncomment and configure if you need API rewrites
  // async rewrites() {
  //   return [
  //     { source: "/api/:path*", destination: "http://localhost:5005/:path*" },
  //   ];
  // },
};

export default nextConfig;
