/**
 * Launch readiness check:
 *   npm run check:launch
 *
 * Lists every [BRACKET] placeholder, missing photo, and unconfirmed setting
 * with exact file paths and line numbers. Exits with code 1 if anything is
 * still missing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const CONFIG_PATH = path.join(ROOT, 'photos.config.json');

const issues = {
  placeholders: [],
  missingPhotos: [],
  unconfirmed: [],
};

// 1. Scan src/ and index.html for [BRACKET] placeholders (ignore Tailwind arbitrary classes like [44px], [4/5], etc.)
function scanFileForPlaceholders(filePath) {
  const rel = path.relative(ROOT, filePath).replaceAll('\\', '/');
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

  const bracketRe = /\[([A-Z][A-Z0-9\s'’\-]{1,40})\]/g;
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
    let match;
    while ((match = bracketRe.exec(line)) !== null) {
      const token = match[0];
      issues.placeholders.push(`${rel}:${idx + 1}  ${token}`);
    }
  });
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(ts|tsx|html)$/i.test(entry.name)) {
      scanFileForPlaceholders(full);
    }
  }
}

walk(SRC_DIR);
scanFileForPlaceholders(path.join(ROOT, 'index.html'));

// 2. Check all required images from photos.config.json exist in public/images/
const photoConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const existingImages = fs.existsSync(IMAGES_DIR)
  ? new Set(fs.readdirSync(IMAGES_DIR))
  : new Set();

for (const slot of Object.keys(photoConfig)) {
  if (slot.startsWith('_')) continue;
  const hasMatch =
    existingImages.has(`${slot}.jpg`) ||
    existingImages.has(`${slot}.jpeg`) ||
    existingImages.has(`${slot}.png`) ||
    existingImages.has(`${slot}.webp`);
  if (!hasMatch) {
    issues.missingPhotos.push(`public/images/${slot}.jpg (see IMAGES.md)`);
  }
}

// Check OG share image exists
if (!fs.existsSync(path.join(ROOT, 'public', 'og-image.png'))) {
  issues.missingPhotos.push('public/og-image.png (1200x630 share image)');
}

// 3. Check unconfirmed settings in src/content.ts
const contentLines = fs.readFileSync(path.join(SRC_DIR, 'content.ts'), 'utf8').split(/\r?\n/);
contentLines.forEach((line, idx) => {
  const ln = idx + 1;
  if (/\bisLive\s*:\s*false\b/.test(line)) {
    issues.unconfirmed.push(`src/content.ts:${ln}  SITE.isLive is false (site is hidden from Google and shows "Test version")`);
  }
  if (/https:\/\/\[/.test(line)) {
    issues.unconfirmed.push(`src/content.ts:${ln}  SITE.siteUrl is still a placeholder`);
  }
  if (/minimumDaysNeeded\s*:/.test(line)) {
    const prevLine = contentLines[idx - 1] || '';
    if (/confirm/i.test(prevLine) || /confirm/i.test(line)) {
      issues.unconfirmed.push(`src/content.ts:${ln}  ORDER_FORM.minimumDaysNeeded needs confirmation from Manoj`);
    }
  }
  if (/whatsappUrl\s*:/.test(line)) {
    issues.unconfirmed.push(`src/content.ts:${ln}  SITE.whatsappUrl (confirm number with Manoj before launch)`);
  }
});

const totalIssues =
  issues.placeholders.length +
  issues.missingPhotos.length +
  issues.unconfirmed.length;

console.log('=== Launch Readiness Check ===\n');

console.log(`[BRACKET] placeholders (${issues.placeholders.length}):`);
if (issues.placeholders.length === 0) console.log('  ✓ None');
else issues.placeholders.forEach((p) => console.log(`  - ${p}`));

console.log(`\nMissing photos (${issues.missingPhotos.length}):`);
if (issues.missingPhotos.length === 0) console.log('  ✓ All photos present');
else issues.missingPhotos.forEach((p) => console.log(`  - ${p}`));

console.log(`\nUnconfirmed details (${issues.unconfirmed.length}):`);
if (issues.unconfirmed.length === 0) console.log('  ✓ None');
else issues.unconfirmed.forEach((p) => console.log(`  - ${p}`));

console.log(`\nTotal items remaining: ${totalIssues}`);
if (totalIssues > 0) {
  console.error('Launch check FAILED — fix the items above before going live.');
  process.exit(1);
}
console.log('Launch check PASSED — ready to go live!');
