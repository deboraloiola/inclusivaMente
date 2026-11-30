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
  }
});
