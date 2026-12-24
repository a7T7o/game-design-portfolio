// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://a7t7o.github.io',
  base: '/personal-homepage',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  devToolbar: {
    enabled: false,
  },
});
