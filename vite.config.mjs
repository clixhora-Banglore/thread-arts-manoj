import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getAvailableImages() {
  const imagesDir = path.resolve(__dirname, 'public/images');
  if (!fs.existsSync(imagesDir)) return [];
  return fs
    .readdirSync(imagesDir)
    .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file));
}

function readIsLiveFlag() {
  const contentPath = path.resolve(__dirname, 'src/content.ts');
  if (!fs.existsSync(contentPath)) return false;
  const source = fs.readFileSync(contentPath, 'utf8');
  return /\bisLive\s*:\s*true\b/.test(source);
}

function noIndexPlugin() {
  const isLive = readIsLiveFlag();
  return {
    name: 'thread-arts-noindex',
    transformIndexHtml() {
      if (isLive) return [];
      return [
        {
          tag: 'meta',
          attrs: { name: 'robots', content: 'noindex, nofollow' },
          injectTo: 'head',
        },
      ];
    },
    generateBundle() {
      const robotsContent = isLive
        ? 'User-agent: *\nAllow: /\n'
        : 'User-agent: *\nDisallow: /\n';
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robotsContent,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), noIndexPlugin()],
  define: {
    __AVAILABLE_IMAGES__: JSON.stringify(getAvailableImages()),
  },
});
