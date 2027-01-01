import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import starlightCatppuccin from '@catppuccin/starlight';
import type { AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';
import starlightAutoSidebar from 'starlight-auto-sidebar';
import starlightLinksValidator from 'starlight-links-validator';

const site = 'https://eslint-plugin-package-json.dev';

const config: AstroUserConfig = defineConfig({
  experimental: {
    clientPrerender: true,
  },
  integrations: [
    starlight({
      components: {
        Footer: './src/components/Footer.astro',
        Head: './src/components/Head.astro',
      },
      favicon: '/images/favicon.svg',
      logo: {
        dark: './src/assets/logo/logo-dark.svg',
        light: './src/assets/logo/logo-light.svg',
      },
      plugins: [starlightAutoSidebar(), starlightCatppuccin(), starlightLinksValidator()],
      sidebar: [
        { label: 'Getting Started', slug: 'getting-started' },
        { label: 'Rule List', slug: 'rule-list' },
        {
          collapsed: true,
          items: [{ autogenerate: { collapsed: true, directory: 'rules' } }],
          label: 'Rules',
        },
        {
          items: [
            {
              autogenerate: { directory: 'migrations' },
            },
          ],
          label: 'Migration Guides',
        },
        {
          collapsed: true,
          items: [
            {
              autogenerate: { collapsed: true, directory: 'getting-involved' },
            },
          ],
          label: 'Getting Involved',
        },
      ],
      social: [
        {
          href: 'https://github.com/michaelfaith/eslint-plugin-package-json',
          icon: 'github',
          label: 'GitHub',
        },
      ],
      title: 'ESLint Plugin: Package JSON',
    }),
  ],
  markdown: {
    processor: satteri({
      features: { directive: true },
    }),
  },
  outDir: './dist-site',
  prefetch: {
    defaultStrategy: 'hover',
  },
  publicDir: './site/public',
  root: './site',
  server: {
    port: 3000,
  },
  site,
  srcDir: './site/src',
});

export default config;
