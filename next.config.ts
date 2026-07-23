import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],

  images: {
    qualities: [75, 90, 95, 100],
    remotePatterns: [
      { protocol: "https", hostname: "*.convex.cloud" },
      { protocol: "https", hostname: "*.eu-west-1.convex.cloud" },
      { protocol: "https", hostname: "paspasburada.com.tr" },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  productionBrowserSourceMaps: false,

  // Vercel Analytics için (opsiyonel)
  // analyticsId: process.env.VERCEL_ANALYTICS_ID,

  // Performans: CSS inline boyutunu optimize et
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Düşük bellekli CI/agent ortamlarında page-data worker OOM'unu önler.
    cpus: 1,
  },

  // Gzip sıkıştırma için header'lar
  headers: async () => [
    {
      source: "/media/(.*)",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
      ],
    },
  ],
};

export default nextConfig;
