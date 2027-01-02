import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getAvailableImages() {
  const imagesDir = path.resolve(__dirname, 'public/images');
  if (!fs.existsSync(imagesDir)) return [];
  const results = [];
  for (const file of fs.readdirSync(imagesDir)) {
    if (/\.(jpe?g|png|webp|avif)$/i.test(file)) {
      results.push(file);
    }
  }
  const plansDir = path.join(imagesDir, 'plans');
  if (fs.existsSync(plansDir)) {
    for (const file of fs.readdirSync(plansDir)) {
      if (/\.(jpe?g|png|webp|avif)$/i.test(file)) {
        results.push(`plans/${file}`);
      }
    }
  }
  return results;
}

function readSiteConfig() {
  const contentPath = path.resolve(__dirname, 'src/content.ts');
  if (!fs.existsSync(contentPath)) {
    return { isLive: false, siteUrl: 'https://[YOUR-WEBSITE-URL]' };
  }
  const source = fs.readFileSync(contentPath, 'utf8');
  const isLive = /\bisLive\s*:\s*true\b/.test(source);
  const siteUrlMatch = source.match(/\bsiteUrl\s*:\s*['"]([^'"]+)['"]/);
  const siteUrl = siteUrlMatch ? siteUrlMatch[1].replace(/\/+$/, '') : 'https://[YOUR-WEBSITE-URL]';
  return { isLive, siteUrl };
}

function siteMetaPlugin() {
  const { isLive, siteUrl } = readSiteConfig();
  return {
    name: 'thread-arts-site-meta',
    transformIndexHtml() {
      const tags = [
        {
          tag: 'meta',
          attrs: { property: 'og:type', content: 'website' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { property: 'og:site_name', content: 'Thread Arts by Manoj' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { property: 'og:title', content: 'Thread Arts by Manoj — Handmade Thread Portrait Gifts' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: {
            property: 'og:description',
            content:
              'Every picture holds a story. Send us a photo you love and Manoj recreates it by hand, one black thread at a time.',
          },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { property: 'og:url', content: `${siteUrl}/` },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image', content: `${siteUrl}/og-image.png` },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:width', content: '1200' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:height', content: '630' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:card', content: 'summary_large_image' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:title', content: 'Thread Arts by Manoj' },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: {
            name: 'twitter:description',
            content: 'Every picture holds a story. Handmade circular thread portrait gifts.',
          },
          injectTo: 'head',
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:image', content: `${siteUrl}/og-image.png` },
          injectTo: 'head',
        },
      ];

      if (!isLive) {
        tags.push({
          tag: 'meta',
          attrs: { name: 'robots', content: 'noindex, nofollow' },
          injectTo: 'head',
        });
      }

      return tags;
    },
    generateBundle() {
      // Keep robots.txt open so WhatsApp/Instagram can read the og:image link preview.
      // Search engine indexing is controlled solely by the <meta name="robots" content="noindex, nofollow"> tag.
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: 'User-agent: *\nAllow: /\n',
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), siteMetaPlugin()],
  define: {
    __AVAILABLE_IMAGES__: JSON.stringify(getAvailableImages()),
  },
});
