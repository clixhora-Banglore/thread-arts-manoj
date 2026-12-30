/**
 * Photo preparation tool:
 *   npm run photos
 *
 * Reads original photos from `raw-photos/` (matching slot names from IMAGES.md,
 * e.g. `hero-portrait.jpg`, `manoj-photo.png`, `reel-1-crying-woman.heic`).
 * - Accepts JPG, PNG, WebP, and HEIC (uses `heic-convert` on Windows when Sharp cannot decode HEIC).
 * - Strips all EXIF / GPS / hidden metadata automatically (Sharp omits metadata by default).
 * - Crops/resizes using `photos.config.json` (never modifies originals in `raw-photos/`).
 * - Warns if a source photo is smaller than the recommended size.
 * - When `hero-portrait` is added, also generates `src/data/heroThreadPattern.ts` from it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import convertHeic from 'heic-convert';
import { generatePatternFromGrayscale } from './generate-hero-threads.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'raw-photos');
const OUT_DIR = path.join(ROOT, 'public', 'images');
const CONFIG_PATH = path.join(ROOT, 'photos.config.json');

const SUPPORTED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif']);
const HEIC_EXT = new Set(['.heic', '.heif']);

function loadConfig() {
  const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  const entries = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!key.startsWith('_')) entries[key] = val;
  }
  return entries;
}

function findRawFile(slotName, files) {
  const matches = files.filter((file) => {
    const ext = path.extname(file).toLowerCase();
    const base = path.basename(file, path.extname(file));
    return base === slotName && SUPPORTED_EXT.has(ext);
  });
  return matches[0] || null;
}

async function decodeInputBuffer(srcPath, ext) {
  const rawBuffer = fs.readFileSync(srcPath);
  if (!HEIC_EXT.has(ext)) {
    return rawBuffer;
  }

  // Try Sharp first; fall back to pure-JS/WASM heic-convert on Windows/Linux builds without libheif.
  try {
    await sharp(rawBuffer).metadata();
    return rawBuffer;
  } catch {
    const jpegBuffer = await convertHeic({
      buffer: rawBuffer,
      format: 'JPEG',
      quality: 0.95,
    });
    return Buffer.from(jpegBuffer);
  }
}

async function generateHeroPatternFromImage(imagePath) {
  const GRID = 128;
  const { data } = await sharp(imagePath)
    .resize(GRID, GRID, { fit: 'cover' })
    .grayscale()
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const target = new Float32Array(GRID * GRID);
  for (let i = 0; i < GRID * GRID; i++) {
    const luminance = data[i] / 255;
    const dx = ((i % GRID) + 0.5) / GRID - 0.5;
    const dy = (Math.floor(i / GRID) + 0.5) / GRID - 0.5;
    if (dx * dx + dy * dy <= 0.48 * 0.48) {
      target[i] = Math.pow(1 - luminance, 1.25);
    }
  }

  const outPath = generatePatternFromGrayscale(target, GRID, 950);
  console.log(`  ↳ Generated Hero thread pattern from hero-portrait.jpg -> ${path.relative(ROOT, outPath)}`);
}

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const config = loadConfig();
  const files = fs.readdirSync(RAW_DIR).filter((f) => {
    const full = path.join(RAW_DIR, f);
    return fs.statSync(full).isFile();
  });

  if (files.length === 0) {
    console.log('No photos found in raw-photos/. Add originals matching IMAGES.md names and run again.');
    return;
  }

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const base = path.basename(file, path.extname(file));
    if (!SUPPORTED_EXT.has(ext)) {
      console.warn(`SKIP (unsupported format): ${file} — use JPG, PNG, WebP, or HEIC.`);
    } else if (!config[base]) {
      console.warn(`SKIP (unknown slot name): ${file} — rename to match a slot in IMAGES.md.`);
    }
  }

  let processed = 0;
  let warnings = 0;
  let failures = 0;

  for (const [slot, spec] of Object.entries(config)) {
    const file = findRawFile(slot, files);
    if (!file) continue;

    const srcPath = path.join(RAW_DIR, file);
    const outPath = path.join(OUT_DIR, `${slot}.jpg`);
    const ext = path.extname(file).toLowerCase();

    try {
      const inputBuffer = await decodeInputBuffer(srcPath, ext);
      const meta = await sharp(inputBuffer).metadata();
      const srcW = meta.width || 0;
      const srcH = meta.height || 0;

      if (srcW < spec.width || srcH < spec.height) {
        warnings++;
        console.warn(
          `WARN (small photo): ${file} is ${srcW}x${srcH}px; recommended at least ${spec.width}x${spec.height}px. It may look soft.`,
        );
      }

      // .rotate() honors EXIF orientation FIRST, then metadata is stripped on output (no .withMetadata()).
      await sharp(inputBuffer)
        .rotate()
        .resize(spec.width, spec.height, {
          fit: 'cover',
          position: spec.position || 'attention',
          withoutEnlargement: false,
        })
        .jpeg({
          quality: spec.quality || 82,
          mozjpeg: true,
          progressive: true,
        })
        .toFile(outPath);

      const outSizeKB = Math.round(fs.statSync(outPath).size / 1024);
      console.log(
        `OK  ${file} -> public/images/${slot}.jpg (${spec.width}x${spec.height}, ${outSizeKB} KB, position: ${spec.position || 'attention'}, EXIF stripped)`,
      );
      processed++;

      if (slot === 'hero-portrait') {
        await generateHeroPatternFromImage(outPath);
      }
    } catch (err) {
      failures++;
      if (HEIC_EXT.has(ext)) {
        console.error(
          `ERROR decoding HEIC file ${file}: ${err.message}. If the file is corrupted or unsupported, convert it to JPG first and re-run npm run photos.`,
        );
      } else {
        console.error(`ERROR processing ${file}: ${err.message}`);
      }
    }
  }

  console.log(`\nDone: ${processed} processed, ${warnings} warning(s), ${failures} error(s). Originals in raw-photos/ were not modified.`);
  if (failures > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
