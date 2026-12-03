import { defineConfig } from 'astro/config';

// ELSEWHERE_SITE is the public origin used in canonical URLs and RSS.
// ELSEWHERE_BASE is the URL prefix (with leading and trailing slash) when the
// FTP host serves the site from a subdirectory. The upload root is dist/.
const site = process.env.ELSEWHERE_SITE || 'https://elsewhere.example';
const base = process.env.ELSEWHERE_BASE || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
