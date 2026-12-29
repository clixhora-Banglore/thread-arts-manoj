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

export default defineConfig({
  plugins: [react()],
  define: {
    __AVAILABLE_IMAGES__: JSON.stringify(getAvailableImages()),
  },
});
