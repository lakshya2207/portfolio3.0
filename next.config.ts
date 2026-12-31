import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents/partialPrefetching are off: the OpenNext Cloudflare
  // adapter warns Cache Components aren't fully supported yet
  // (https://github.com/opennextjs/opennextjs-cloudflare/pull/1318).
  devIndicators: false,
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

// Only `next dev` should wire up the local Cloudflare context. Without this
// guard, `next build`/`next start` also ran it, putting production builds
// into dev mode (HMR, dev overlay) silently.
if (process.env.NODE_ENV === "development") {
  import("@opennextjs/cloudflare").then((m) =>
    m.initOpenNextCloudflareForDev(),
  );
}
