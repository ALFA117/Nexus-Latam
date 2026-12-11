import withPWA from '@ducanh2912/next-pwa';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',

  // @coinbase/cdp-sdk (pulled in transitively via wagmi's baseAccount
  // connector -> @base-org/account) statically imports optional x402
  // payment-signing packages (@x402/core, @x402/evm, @x402/svm) that this
  // app never installs or uses -- nothing here calls Coinbase's x402 flow.
  // Without this, a clean `npm install` + build fails with
  // "Module not found" for those paths (it doesn't fail locally only
  // because an existing node_modules already had them cached/resolved).
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@x402/core/client': false,
      '@x402/svm/exact/client': false,
      '@x402/evm': false,
    };
    return config;
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',       value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy',        value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',     value: 'camera=(), microphone=(), geolocation=()' },
          {
            key:   'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob:",
              // The service worker re-fetches Google Fonts for its CacheFirst
              // cache, and a worker's fetch() is checked against connect-src,
              // not style-src/font-src. Without these two origins every visit
              // after the worker takes control loses the fonts.
              "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://*.arbitrum.io wss://*.arbitrum.io https://api.bitso.com http://localhost:3001",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default withPWA({
  dest:              'public',
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline:    true,
  disable:           process.env.NODE_ENV === 'development',
  // The manifest's install screenshot is only fetched by the browser's
  // install dialog; keep it out of every visitor's precache.
  publicExcludes:    ['!noprecache/**/*', '!screenshot-desktop.jpg'],
  workboxOptions: {
    disableDevLogs: true,
    runtimeCaching: [
      {
        // Cache Google Fonts
        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
        handler:    'CacheFirst',
        options: {
          cacheName:        'google-fonts',
          expiration:       { maxEntries: 10, maxAgeSeconds: 365 * 24 * 60 * 60 },
          cacheableResponse: { statuses: [0, 200] },
        },
      },
      {
        // Cache API health & FX quotes (short TTL)
        urlPattern: /^http:\/\/localhost:3001\/api\/v1\/(health|fx)\/.*/i,
        handler:    'StaleWhileRevalidate',
        options: {
          cacheName:        'nexus-api-cache',
          expiration:       { maxEntries: 20, maxAgeSeconds: 60 },
        },
      },
      {
        // Cache static Next.js assets aggressively
        urlPattern: /^\/_next\/static\/.*/i,
        handler:    'CacheFirst',
        options: {
          cacheName:        'next-static',
          expiration:       { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
        },
      },
    ],
  },
})(nextConfig);
