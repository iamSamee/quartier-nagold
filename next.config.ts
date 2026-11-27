import type { NextConfig } from "next";

// Alte PHP-URLs dauerhaft auf die sauberen URLs umleiten (wie in der .htaccess).
const legacyPages = [
  "impressum",
  "datenschutz",
  "monteurszimmer-nagold",
  "mitarbeiterunterkunft-nagold",
  "monteurwohnung-nagold",
  "firmenunterkunft-nagold",
  "langzeitunterkunft-nagold",
  "unterkunft-geschaeftsreisende-nagold",
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  async redirects() {
    return [
      { source: "/index.php", destination: "/", statusCode: 301 },
      { source: "/sitemap.php", destination: "/sitemap.xml", statusCode: 301 },
      ...legacyPages.map((page) => ({ source: `/${page}.php`, destination: `/${page}`, statusCode: 301 })),
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/fonts/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/(images|videos)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
    ];
  },
};

export default nextConfig;
