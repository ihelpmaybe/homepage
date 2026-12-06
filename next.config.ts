import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static Pages face lives in sibling ihelpmaybe.github.io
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
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Allow Odysee embeds; do not set X-Frame-Options DENY site-wide
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Production hub does not need eval; keep unsafe-inline for Next boot CSS/script.
              // Hub footer.js + visit pixel load from Pages (static export ignores these headers on GH Pages).
              "script-src 'self' 'unsafe-inline' https://ihelpmaybe.github.io",
              "style-src 'self' 'unsafe-inline' https://ihelpmaybe.github.io",
              "img-src 'self' data: blob: https:",
              "font-src 'self' data:",
              "connect-src 'self' https: wss: ws: blob:",
              "worker-src 'self' blob:",
              "frame-src 'self' https://odysee.com https://*.odysee.com",
              "media-src 'self' https: blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
