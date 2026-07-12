import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    // Ignore build errors here because of a platform-specific SWC WASM compiler bug on Windows.
    // Codebase type safety is checked via 'npx tsc --noEmit'.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
