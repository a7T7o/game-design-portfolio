// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://a7t7o.github.io',
  base: '/game-design-portfolio',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  devToolbar: {
    enabled: false,
  },
});
