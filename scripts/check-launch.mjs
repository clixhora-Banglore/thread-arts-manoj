/**
 * Launch readiness check:
 *   npm run check:launch
 *
 * Lists every [BRACKET] placeholder, missing photo, and unconfirmed setting
 * with exact file paths and line numbers. Hidden sections are listed as
 * "waiting" rather than errors. Exits with code 1 if anything required is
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

const contentPath = path.join(SRC_DIR, 'content.ts');
const contentSource = fs.readFileSync(contentPath, 'utf8');
const contentLines = contentSource.split(/\r?\n/);

// Read section visibility toggles from src/content.ts
const showBeforeAfter = /\bshowBeforeAfter\s*:\s*true\b/.test(contentSource);
const showReviews = /\bshowReviews\s*:\s*true\b/.test(contentSource);
const showManojPhoto = /\bshowManojPhoto\s*:\s*true\b/.test(contentSource);

const issues = {
  placeholders: [],
  missingPhotos: [],
  unconfirmed: [],
};

const waiting = [];
const hiddenSlots = new Set();

if (!showBeforeAfter) {
  waiting.push('Before/After section is hidden (SECTIONS.showBeforeAfter = false) — waiting for matching before-photo + after-thread');
  hiddenSlots.add('before-photo');
  hiddenSlots.add('after-thread');
}
if (!showReviews) {
  waiting.push('Reviews section is hidden (SECTIONS.showReviews = false) — waiting for real customer reviews');
}
if (!showManojPhoto) {
  waiting.push("Manoj's photo is hidden (SECTIONS.showManojPhoto = false) — waiting for real photo of Manoj");
  hiddenSlots.add('manoj-photo');
}

// Find line ranges of REVIEWS block when hidden so its placeholder text is "waiting", not an error
const reviewsStart = contentLines.findIndex((l) => l.startsWith('export const REVIEWS ='));
const reviewsEnd = reviewsStart >= 0
  ? contentLines.findIndex((l, i) => i > reviewsStart && l.startsWith('export const '))
  : -1;

function isHiddenContentLine(rel, lineNum) {
  if (rel !== 'src/content.ts') return false;
  if (!showReviews && reviewsStart >= 0) {
    const end = reviewsEnd >= 0 ? reviewsEnd : contentLines.length;
    if (lineNum >= reviewsStart + 1 && lineNum <= end) return true;
  }
  if (!showManojPhoto && contentLines[lineNum - 1]?.includes('[REAL PHOTO OF MANOJ]')) {
    return true;
  }
  return false;
}

// 1. Scan src/ and index.html for [BRACKET] placeholders (ignore Tailwind arbitrary classes like [44px], [4/5], etc.)
function scanFileForPlaceholders(filePath) {
  const rel = path.relative(ROOT, filePath).replaceAll('\\', '/');
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

  const bracketRe = /\[([A-Z][A-Z0-9\s'’\-]{1,40})\]/g;
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;
    if (isHiddenContentLine(rel, idx + 1)) return;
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
    if (hiddenSlots.has(slot)) {
      // Already listed cleanly under Waiting
      continue;
    }
    issues.missingPhotos.push(`public/images/${slot}.jpg (see IMAGES.md)`);
  }
}

// Check OG share image exists
if (!fs.existsSync(path.join(ROOT, 'public', 'og-image.png'))) {
  issues.missingPhotos.push('public/og-image.png (1200x630 share image)');
}

// 3. Check unconfirmed settings in src/content.ts
const confirmed = [
  'WhatsApp number confirmed: 8749041522',
  'One size (24 inch) portrait pricing confirmed: 1 Person ₹4,999 (was ₹8,000), Couple ₹6,499, 3+ Ask on WhatsApp',
  'Included items & free home delivery all over India confirmed (urgent orders: small extra charge)',
  'Payment confirmed: ₹500 advance, rest cash on delivery (website takes no payment)',
  'Damage replacement guarantee & FAQ answers confirmed',
];

contentLines.forEach((line, idx) => {
  const ln = idx + 1;
  if (/\bisLive\s*:\s*false\b/.test(line)) {
    issues.unconfirmed.push(`src/content.ts:${ln}  SITE.isLive is false (site is hidden from Google and shows "Test version")`);
  }
  if (/https:\/\/\[/.test(line)) {
    issues.unconfirmed.push(`src/content.ts:${ln}  SITE.siteUrl is still a placeholder`);
  }
  if (/Waiting for Manoj's approval/i.test(line)) {
    issues.unconfirmed.push(`src/content.ts:${ln + 1}  MEET_MANOJ.story is drafted and waiting for Manoj's approval`);
  }
});

// Always require explicit sign-off on photo permissions
issues.unconfirmed.push('Permission from people in photos (confirm written/DM permission for every person shown before launch)');

const totalIssues =
  issues.placeholders.length +
  issues.missingPhotos.length +
  issues.unconfirmed.length;

console.log('=== Launch Readiness Check ===\n');

console.log(`Confirmed details (${confirmed.length}):`);
confirmed.forEach((c) => console.log(`  ✓ ${c}`));

console.log(`\n[BRACKET] placeholders (${issues.placeholders.length}):`);
if (issues.placeholders.length === 0) console.log('  ✓ None');
else issues.placeholders.forEach((p) => console.log(`  - ${p}`));

console.log(`\nMissing photos (${issues.missingPhotos.length}):`);
if (issues.missingPhotos.length === 0) console.log('  ✓ All active photos present');
else issues.missingPhotos.forEach((p) => console.log(`  - ${p}`));

console.log(`\nUnconfirmed details (${issues.unconfirmed.length}):`);
if (issues.unconfirmed.length === 0) console.log('  ✓ None');
else issues.unconfirmed.forEach((p) => console.log(`  - ${p}`));

console.log(`\nWaiting (hidden sections — not errors) (${waiting.length}):`);
if (waiting.length === 0) console.log('  ✓ None');
else waiting.forEach((w) => console.log(`  ⏳ ${w}`));

console.log(`\nTotal blocking items remaining: ${totalIssues}`);
if (totalIssues > 0) {
  console.error('Launch check FAILED — fix the blocking items above before going live.');
  process.exit(1);
}
console.log('Launch check PASSED — ready to go live!');
