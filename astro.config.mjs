import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // The host's free address (canonical URLs, sitemaps, social-share tags). No custom domain.
  site: 'https://ma-senior-pool-league.pages.dev',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  // Lets `npm run dev` answer on GitHub Codespaces' forwarded address (.devcontainer/).
  server: {
    allowedHosts: ['.app.github.dev'],
  },
});
