import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// The browser talks to the API directly (lib/api.js) and shows photos from its
// storage URLs: /files on the API with the local storage provider, or the S3
// bucket / CDN (set NEXT_PUBLIC_MEDIA_ORIGIN to its origin) in production.
const origin = (url: string | undefined) => {
  try {
    return url ? new URL(url).origin : "";
  } catch {
    return "";
  }
};
const api = origin(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080");
const media = origin(process.env.NEXT_PUBLIC_MEDIA_ORIGIN);
const sources = [api, media].filter(Boolean).join(" ");

// No nonces: every page is a client component and much of it is statically
// prerendered (see node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md,
// "Without Nonces"). Tokens live in localStorage, so keeping injected script out
// matters. `upgrade-insecure-requests` is left out on purpose: it would rewrite
// the local API's http:// photo URLs to https:// and break them.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${sources}`,
  "font-src 'self'",
  // Downloads fetch the image itself, so media needs connect-src too. Dev adds the HMR socket.
  `connect-src 'self' ${sources}${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Selfies come from a file input (capture="user"), which needs no camera permission.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
