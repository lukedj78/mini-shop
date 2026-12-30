import type { NextConfig } from 'next'
import { withEve } from 'eve/next'
import createNextIntlPlugin from 'next-intl/plugin'

const isDev = process.env.NODE_ENV === 'development'

// No HSTS: the shop runs on localhost over http, and a browser would remember the rule for every other local app.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      `connect-src 'self'${isDev ? ' ws:' : ''}`,
      "object-src 'none'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
]

const nextConfig: NextConfig = {
  // Tailwind runs as a Turbopack loader, with no PostCSS config.
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } } },
  // Read from disk when the database opens and when a link's picture is drawn, so the build has to be told to bring them along.
  outputFileTracingIncludes: { '/**': ['./lib/db/migrations/**'], '/api/preview/**': ['./public/art/*.svg'] },
  // The reviews of a project once had a page of their own.
  redirects: async () =>
    ['', '/en'].map((prefix) => ({ source: `${prefix}/projects/:id/reviews`, destination: `${prefix}/projects/:id#recensioni`, permanent: true })),
  headers: async () => [{ source: '/(.*)', headers: securityHeaders }],
}

// The assistant runs beside Next in its own process, and `/eve/*` is forwarded to it.
export default withEve(createNextIntlPlugin()(nextConfig))
