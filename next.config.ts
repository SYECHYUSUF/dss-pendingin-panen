import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use Webpack instead of Turbopack for darwin/arm64 compatibility
  turbopack: undefined,
};

export default nextConfig;
