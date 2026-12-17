import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const publicEnv = {
    EXPO_PUBLIC_SUPABASE_URL: env.VITE_SUPABASE_URL || '',
    EXPO_PUBLIC_SUPABASE_ANON_KEY: env.VITE_SUPABASE_ANON_KEY || '',
    EXPO_PUBLIC_VAPID_PUBLIC_KEY: env.VITE_VAPID_PUBLIC_KEY || '',
    EXPO_PUBLIC_SENTRY_DSN: env.VITE_SENTRY_DSN || '',
    EXPO_PUBLIC_REVENUECAT_WEB_API_KEY: env.VITE_REVENUECAT_WEB_API_KEY || '',
    EXPO_PUBLIC_POSTHOG_KEY: env.POSTHOG_KEY || '',
    EXPO_PUBLIC_POSTHOG_HOST: env.POSTHOG_HOST || 'https://us.i.posthog.com'
  }

  return {
    define: {
      ...Object.fromEntries(
        Object.entries(publicEnv).map(([key, value]) => [`process.env.${key}`, JSON.stringify(value)])
      )
    },
    plugins: [
      react(),
      VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: [
        'favicon.ico',
        'icons/favicon-16.png',
        'icons/favicon-32.png',
        'icons/apple-touch-icon.png'
      ],
      manifest: {
        name: 'Kade — Focus Timer',
        short_name: 'Kade',
        id: '/',
        description: 'A calm focus timer and study planner for focused work, breaks, and shared sessions.',
        theme_color: '#0a0d10',
        background_color: '#0a0d10',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        lang: 'en',
        dir: 'ltr',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        categories: ['productivity', 'education', 'utilities'],
        prefer_related_applications: false,
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          {
            name: 'Start a focus session',
            short_name: 'Focus',
            description: 'Choose a length and begin focusing.',
            url: '/app/focus',
            icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
          },
          {
            name: 'Plan your tasks',
            short_name: 'Planner',
            description: 'Review and organize your tasks.',
            url: '/app/planner',
            icons: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }]
          }
        ]
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}']
      },
      devOptions: { enabled: true }
      })
    ]
  }
})
