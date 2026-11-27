import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static files for GitHub Pages (ihelpmaybe.github.io root)
  output: "export",
  images: { unoptimized: true },
  // Dev browser uses 127.0.0.1 — without this, HMR/fonts are blocked
  allowedDevOrigins: ["127.0.0.1"],
  webpack: (config) => {
    // gsap ships sideEffects:false; keep CSSPlugin registration alive
    config.module.rules.push({
      test: /[\\/]node_modules[\\/]gsap[\\/]/,
      sideEffects: true,
    });
    return config;
  },
};

export default nextConfig;
