import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [react(), tailwind({ applyBaseStyles: false })],
  devToolbar: {
    enabled: false
  },
  server: {
    allowedHosts: ['.trycloudflare.com', '.lhr.life', '.loca.lt']
  },
  vite: {
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:3001',
          changeOrigin: true
        }
      }
    }
  }
});
