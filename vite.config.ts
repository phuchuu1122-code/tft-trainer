import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const ALLOWED_RIOT_HOSTS = new Set([
  'vn2.api.riotgames.com',
  'kr.api.riotgames.com',
  'na1.api.riotgames.com',
  'euw1.api.riotgames.com',
  'sg2.api.riotgames.com',
  'tw2.api.riotgames.com',
  'sea.api.riotgames.com',
  'asia.api.riotgames.com',
  'americas.api.riotgames.com',
  'europe.api.riotgames.com',
]);

function riotTftApiProxy(): Plugin {
  const handler = async (
    req: import('http').IncomingMessage,
    res: import('http').ServerResponse,
    next: () => void
  ) => {
    if (!req.url || !req.url.startsWith('/api/riot-tft')) {
      return next();
    }
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const host = parsed.searchParams.get('host') ?? '';
      const apiPath = parsed.searchParams.get('path') ?? '';
      const token = (req.headers['x-riot-token'] as string | undefined) ?? '';

      if (!ALLOWED_RIOT_HOSTS.has(host)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Host Riot API không hợp lệ.' }));
        return;
      }
      if (!apiPath.startsWith('/tft/')) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Endpoint TFT API không hợp lệ.' }));
        return;
      }
      if (!token.trim()) {
        res.statusCode = 401;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Thiếu X-Riot-Token (Riot API Key).' }));
        return;
      }

      const upstream = await fetch(`https://${host}${apiPath}`, {
        headers: {
          'X-Riot-Token': token.trim(),
          Accept: 'application/json',
        },
      });
      const text = await upstream.text();
      res.statusCode = upstream.status;
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
      res.end(text);
    } catch (err) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: `Proxy error: ${err instanceof Error ? err.message : String(err)}` }));
    }
  };

  return {
    name: 'riot-tft-api-proxy',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

export default defineConfig({
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react') || id.includes('zustand')) return 'vendor-react';
            return 'vendor-misc';
          }
          if (id.includes('augments.generated.json')) return 'data-augments';
          if (id.includes('specialItems.generated.json')) return 'data-special-items';
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    riotTftApiProxy(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'pwa-icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'TFT Set 19 Trainer – Prismatic Tour',
        short_name: 'TFT19 Trainer',
        description:
          'Cross-platform PWA companion for TFT Set 19 Prismatic Tour: Team Builder, Unlock Tracker, Augment Advisor & Flexible Emblem Solver.',
        theme_color: '#0b0e17',
        background_color: '#0b0e17',
        display: 'standalone',
        orientation: 'any',
        start_url: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/pwa-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg,png,json,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/ddragon\.leagueoflegends\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'ddragon-tft19-assets',
              expiration: {
                maxEntries: 600,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/raw\.communitydragon\.org\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cdragon-assets',
              expiration: {
                maxEntries: 500,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
});
