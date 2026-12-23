// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://a7t7o.github.io',
  base: '/jingtao',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  devToolbar: {
    enabled: false,
  },
});
