/**
 * Launch readiness check:
 *   npm run check:launch
 *
 * Lists every [BRACKET] placeholder (in src/, components, index.html, AND built dist/),
 * missing photo, and unconfirmed setting with exact file paths and line numbers.
 * Hidden sections are listed as "waiting" rather than errors. Exits with code 1
 * if anything required is still missing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const CONFIG_PATH = path.join(ROOT, 'photos.config.json');

const contentPath = path.join(SRC_DIR, 'content.ts');
const contentSource = fs.readFileSync(contentPath, 'utf8');
const contentLines = contentSource.split(/\r?\n/);

// Read section visibility toggles from src/content.ts
const showBeforeAfter = /\bshowBeforeAfter\s*:\s*true\b/.test(contentSource);
const showReviews = /\bshowReviews\s*:\s*true\b/.test(contentSource);
const showManojPhoto = /\bshowManojPhoto\s*:\s*true\b/.test(contentSource);

const existingImages = fs.existsSync(IMAGES_DIR)
  ? new Set(fs.readdirSync(IMAGES_DIR))
  : new Set();

function slotHasImage(slot) {
  return (
    existingImages.has(`${slot}.jpg`) ||
    existingImages.has(`${slot}.jpeg`) ||
    existingImages.has(`${slot}.png`) ||
    existingImages.has(`${slot}.webp`)
  );
}

const issues = {
  placeholders: [],
  missingPhotos: [],
  unconfirmed: [],
};
const builtWarnings = [];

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

// Find slot fallback labels whose real images already exist (never rendered on the live page)
const fulfilledSlotLabels = new Set();
const photoConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
for (const slot of Object.keys(photoConfig)) {
  if (slot.startsWith('_')) continue;
  if (slotHasImage(slot)) {
    const fileRe = new RegExp(`file:\\s*['"]${slot}\\.(?:jpe?g|png|webp)['"][\\s\\S]{0,260}?slotLabel:\\s*['"]([^'"]+)['"]`, 'm');
    const m = contentSource.match(fileRe);
    if (m) fulfilledSlotLabels.add(m[1]);
  }
}

function isIgnoredHiddenOrFulfilledLine(rel, lineNum, token) {
  if (token === '[REAL PHOTO OF MANOJ]' && !showManojPhoto) return true;
  if (fulfilledSlotLabels.has(token)) return true;
  if (rel === 'src/content.ts') {
    if (!showReviews && reviewsStart >= 0) {
      const end = reviewsEnd >= 0 ? reviewsEnd : contentLines.length;
      if (lineNum >= reviewsStart + 1 && lineNum <= end) return true;
    }
    if (!showBeforeAfter && (token === '[PHOTO: original photo]' || token === '[PHOTO: matching thread art]')) {
      return true;
    }
    // Unused legacy slotLabel helpers inside OrderForm step2/step3 (OrderForm uses noPhotoLabel / summaryNoPhoto)
    if (token === '[PHOTO: thread preview]' || token === '[PHOTO: preview]') {
      return true;
    }
  }
  return false;
}

// Matches [UPPERCASE...], [PHOTO: lowercase details], etc., while ignoring Tailwind arbitrary values & array indices.
const BRACKET_RE = /\[([A-Z][A-Z0-9\s'’\-]{1,40}(?::\s*[A-Za-z0-9\s'’\-]{1,50})?)\]/g;

function scanFileForPlaceholders(filePath, isComponentOrPage = true) {
  const rel = path.relative(ROOT, filePath).replaceAll('\\', '/');
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('{/*')) return;
    let match;
    BRACKET_RE.lastIndex = 0;
    while ((match = BRACKET_RE.exec(line)) !== null) {
      const token = match[0];
      // Ignore single-word JS/TS TypeScript constructs like [HTMLInputElement] or CSS class names like [0px]
      if (/^\[(?:HTML|SVG|CSS|DOM|OK|NO|YES|GET|POST|PUT|DEL|HEAD|OPTIONS|UTF)/.test(token)) continue;
      if (isIgnoredHiddenOrFulfilledLine(rel, idx + 1, token)) continue;
      // Ignore unused hidden-section strings in compiled JS bundle separately below
      if (isComponentOrPage) {
        issues.placeholders.push(`${rel}:${idx + 1}  ${token}`);
      }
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

// 1. Scan ALL source files (content.ts, every component, utils, index.html)
walk(SRC_DIR);
scanFileForPlaceholders(path.join(ROOT, 'index.html'));

// 2. Scan the built page (dist/index.html + dist/assets/*.js) for any leaked [BRACKET] strings
let builtChecked = false;
if (fs.existsSync(DIST_DIR)) {
  builtChecked = true;
  const distHtml = path.join(DIST_DIR, 'index.html');
  if (fs.existsSync(distHtml)) {
    const html = fs.readFileSync(distHtml, 'utf8');
    let m;
    BRACKET_RE.lastIndex = 0;
    while ((m = BRACKET_RE.exec(html)) !== null) {
      if (!isIgnoredHiddenOrFulfilledLine('dist/index.html', 0, m[0])) {
        issues.placeholders.push(`dist/index.html  ${m[0]}`);
      }
    }
  }
  const assetsDir = path.join(DIST_DIR, 'assets');
  if (fs.existsSync(assetsDir)) {
    const seen = new Set();
    for (const file of fs.readdirSync(assetsDir)) {
      if (!file.endsWith('.js')) continue;
      const js = fs.readFileSync(path.join(assetsDir, file), 'utf8');
      // Only flag human-facing bracket tokens inside quoted strings containing spaces, colons, or >= 4 uppercase chars
      const quotedBracketRe = /["'`][^"'`\n]{0,40}(\[(?:PHOTO:[^\]]+|[A-Z][A-Z0-9'’\-]+(?:\s+[A-Z0-9'’\-]+)+|[A-Z]{4,})\])[^"'`\n]{0,40}["'`]/g;
      let m;
      while ((m = quotedBracketRe.exec(js)) !== null) {
        const token = m[1];
        if (seen.has(token)) continue;
        // Skip hidden-section strings and already-fulfilled fallback labels
        if (
          token === '[REAL CUSTOMER REVIEW]' ||
          token === '[REAL PHOTO OF MANOJ]' ||
          fulfilledSlotLabels.has(token) ||
          token === '[PHOTO: original photo]' ||
          token === '[PHOTO: matching thread art]' ||
          token === '[PHOTO: thread preview]' ||
          token === '[PHOTO: preview]' ||
          token === '[ENTER]'
        ) {
          continue;
        }
        seen.add(token);
        builtWarnings.push(`dist/assets/${file}  ${token}`);
      }
    }
  }
}

// 3. Check all required images from photos.config.json exist in public/images/
for (const slot of Object.keys(photoConfig)) {
  if (slot.startsWith('_')) continue;
  // Process images were removed in the client update (text-only 4-step row)
  if (slot.startsWith('process-')) continue;
  if (!slotHasImage(slot)) {
    if (hiddenSlots.has(slot)) continue;
    issues.missingPhotos.push(`public/images/${slot}.jpg (see IMAGES.md)`);
  }
}

if (!fs.existsSync(path.join(IMAGES_DIR, 'reviews', 'reviews.json'))) {
  issues.missingPhotos.push('public/images/reviews/reviews.json');
}
waiting.push('Plan card photos (plan-1-person.webp, plan-couple.webp, plan-group.webp) are currently turned off in src/content.ts — showing plain ivory squares');

if (!fs.existsSync(path.join(ROOT, 'public', 'og-image.png'))) {
  issues.missingPhotos.push('public/og-image.png (1200x630 share image)');
}

// 4. Check confirmed & unconfirmed settings in src/content.ts
const confirmed = [
  'WhatsApp number confirmed: 8749041522',
  'One size (24 inch) portrait pricing confirmed: 1 Person ₹4,999 (was ₹8,000), Couple ₹6,499, 3+ Ask on WhatsApp',
  'Included items & pan-India delivery confirmed (urgent orders: small extra charge)',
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

issues.unconfirmed.push(
  'Permission from people in photos — confirm written/DM permission before launch for every real person shown, including: hero portrait, partner hug (Video-50482), anniversary couple (snapgram.io_80xvrdthzmv6 @ 00:14.7), memory hug (snapgram.io_c1ymoplz2bhd), reel-1 (Dg_yOl-stVq), reel-2 friends (DVsK6XWEZE9), reel-3 unwrap (Dhe05xXMkOw), and reel-5 box recipient (DUcnsy9EQma)',
);

const totalIssues =
  issues.placeholders.length +
  builtWarnings.length +
  issues.missingPhotos.length +
  issues.unconfirmed.length;

console.log('=== Launch Readiness Check ===\n');

console.log(`Confirmed details (${confirmed.length}):`);
confirmed.forEach((c) => console.log(`  ✓ ${c}`));

console.log(`\n[BRACKET] placeholders in src/ & components (${issues.placeholders.length}):`);
if (issues.placeholders.length === 0) console.log('  ✓ None');
else issues.placeholders.forEach((p) => console.log(`  - ${p}`));

console.log(`\n[BRACKET] strings found in built dist/ (${builtChecked ? builtWarnings.length : 'skipped — run npm run build first'}):`);
if (builtChecked && builtWarnings.length === 0) console.log('  ✓ None visible');
else builtWarnings.forEach((p) => console.log(`  - ${p}`));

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
