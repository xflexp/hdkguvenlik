import type { NextConfig } from "next";

const isMaintenance = false;

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https:",
  "media-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(self), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy,
  },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  async redirects() {
    const baseRedirects = [
      {
        source: "/home",
        destination: "/",
        permanent: true,
      },
      {
        source: "/anasayfa",
        destination: "/",
        permanent: true,
      },
      {
        source: "/ana-sayfa",
        destination: "/",
        permanent: true,
      },
      {
        source: "/admin/home",
        destination: "/",
        permanent: true,
      },
    ];

    if (isMaintenance) {
      return [
        ...baseRedirects,
        { source: "/teknik-servis", destination: "/", permanent: false },
        { source: "/garanti-kosullari", destination: "/", permanent: false },
        { source: "/montaj-sozlesmesi", destination: "/", permanent: false },
        { source: "/kvkk", destination: "/", permanent: false },
        { source: "/gizlilik-politikasi", destination: "/", permanent: false },
        { source: "/cerez-politikasi", destination: "/", permanent: false },
      ];
    }

    return baseRedirects;
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/dosyalar/:path*",
        headers: [
          {
            key: "Content-Disposition",
            value: "attachment",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
