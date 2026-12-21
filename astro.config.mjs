import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://firl.us',
  trailingSlash: 'always',
  compressHTML: true,
  i18n: { locales: ['de', 'en'], defaultLocale: 'de' },
});
