// Turns the hero photo into a thread pattern (runs on your computer, never on
// the visitor's phone).
//
//   node scripts/generate-hero-portrait-threads.mjs [photo]
//
// Reads : public/images/hero-portrait.jpg (the 1200x1200 version), or [photo]
// Writes: src/data/heroPortraitThreads.ts      pins + thread order
//         public/images/hero-portrait-fit.jpg  photo cropped to match the threads
//         photo-review/hero-threads.png        preview to check by eye
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';

const INPUT = process.argv[2] ?? 'public/images/hero-portrait.jpg';

// The thread area inside the white border, in pixels of the 1200x1200 photo.
// If the photo is replaced or re-cropped, measure these again.
const AREA = { cx: 635, cy: 550, rx: 372, ry: 402 };

const N = 400; // working size
const PINS = 288;
const THREADS = 3000;
const THREAD_WEIGHT = 0.1; // darkness removed by each thread
const MIN_PIN_GAP = 16;
const GAMMA = 1.7; // higher = cleaner face, lighter background
const DARK_POINT = 0.02;
const LIGHT_POINT = 0.93;

if (!existsSync(INPUT)) {
  console.error(`Photo not found: ${INPUT}`);
  process.exit(1);
}
const meta = await sharp(INPUT).metadata();
if (meta.width !== 1200 || meta.height !== 1200) {
  console.error(
    `Expected a 1200x1200 photo but got ${meta.width}x${meta.height}. Update AREA first.`,
  );
  process.exit(1);
}

const crop = {
  left: AREA.cx - AREA.rx,
  top: AREA.cy - AREA.ry,
  width: AREA.rx * 2,
  height: AREA.ry * 2,
};
const gray = await sharp(INPUT)
  .extract(crop)
  .resize(N, N, { fit: 'fill' })
  .greyscale()
  .raw()
  .toBuffer({ resolveWithObject: true });
const step = gray.info.channels;
const photo = new Float32Array(N * N);
for (let i = 0; i < photo.length; i++) photo[i] = gray.data[i * step];

// Box blur, applied twice.
function blur(source, radius) {
  let current = source;
  for (let pass = 0; pass < 2; pass++) {
    for (const horizontal of [true, false]) {
      const out = new Float32Array(N * N);
      const at = (line, pos) => (horizontal ? line * N + pos : pos * N + line);
      for (let line = 0; line < N; line++) {
        let sum = 0;
        let count = 0;
        for (let pos = -radius; pos < N; pos++) {
          if (pos + radius < N) {
            sum += current[at(line, pos + radius)];
            count++;
          }
          if (pos - radius - 1 >= 0) {
            sum -= current[at(line, pos - radius - 1)];
            count--;
          }
          if (pos >= 0) out[at(line, pos)] = sum / count;
        }
      }
      current = out;
    }
  }
  return current;
}

// Remove the even grey haze, then stretch the contrast. Without this step the
// result is a flat grey circle.
const R = N / 2;
const distance2 = (i) => ((i % N) - R) ** 2 + (Math.floor(i / N) - R) ** 2;
const smooth = blur(photo, 2);
const haze = blur(photo, 45);
const flat = new Float32Array(N * N);
const inside = [];
for (let i = 0; i < flat.length; i++) {
  flat[i] = smooth[i] - 0.45 * haze[i];
  if (distance2(i) < R * R * 0.93) inside.push(flat[i]);
}
inside.sort((a, b) => a - b);
const dark = inside[Math.floor(inside.length * DARK_POINT)];
const light = inside[Math.floor(inside.length * LIGHT_POINT)];
const remaining = new Float32Array(N * N);
for (let i = 0; i < flat.length; i++) {
  if (distance2(i) >= R * R * 0.96) continue;
  const v = Math.min(1, Math.max(0, (light - flat[i]) / (light - dark)));
  remaining[i] = v ** GAMMA;
}

// Pin 0 is at the top. Pins go clockwise.
const pin = (i, size, radius) => {
  const angle = (2 * Math.PI * i) / PINS;
  return [size / 2 + radius * Math.sin(angle), size / 2 - radius * Math.cos(angle)];
};
const key = (a, b) => (a < b ? a * PINS + b : b * PINS + a);
const cache = new Map();
function pixels(a, b) {
  const k = key(a, b);
  let list = cache.get(k);
  if (!list) {
    const [ax, ay] = pin(a, N, R - 1);
    const [bx, by] = pin(b, N, R - 1);
    const n = Math.ceil(Math.hypot(ax - bx, ay - by));
    list = new Int32Array(n);
    for (let i = 0; i < n; i++) {
      const x = Math.min(N - 1, Math.round(ax + ((bx - ax) * i) / n));
      const y = Math.min(N - 1, Math.round(ay + ((by - ay) * i) / n));
      list[i] = y * N + x;
    }
    cache.set(k, list);
  }
  return list;
}

// One continuous thread: from each pin, go to the pin whose line covers the
// most darkness still missing.
const order = [0];
const used = new Set();
const recent = [];
let current = 0;
for (let t = 0; t < THREADS; t++) {
  let best = -Infinity;
  let next = -1;
  for (let gap = MIN_PIN_GAP; gap <= PINS - MIN_PIN_GAP; gap++) {
    const candidate = (current + gap) % PINS;
    if (used.has(key(current, candidate)) || recent.includes(candidate)) continue;
    const list = pixels(current, candidate);
    let score = 0;
    for (const p of list) score += remaining[p];
    score /= list.length;
    if (score > best) {
      best = score;
      next = candidate;
    }
  }
  if (next < 0) break;
  for (const p of pixels(current, next)) remaining[p] -= THREAD_WEIGHT;
  used.add(key(current, next));
  recent.push(next);
  if (recent.length > 12) recent.shift();
  order.push(next);
  current = next;
}

await mkdir('src/data', { recursive: true });
await mkdir('public/images', { recursive: true });
await mkdir('photo-review', { recursive: true });

await writeFile(
  'src/data/heroPortraitThreads.ts',
  `// Generated by scripts/generate-hero-portrait-threads.mjs. Do not edit.
// Pin 0 is at the top and pins go clockwise. Draw a line from each entry in
// HERO_THREAD_ORDER to the next one.
export const HERO_PIN_COUNT = ${PINS};
export const HERO_THREAD_ORDER: readonly number[] = ${JSON.stringify(order)};
`,
);

await sharp(INPUT)
  .extract(crop)
  .resize(1000, 1000, { fit: 'fill' })
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('public/images/hero-portrait-fit.jpg');

const S = 830;
const points = order
  .map((p) => pin(p, S, S / 2 - 1).map((v) => v.toFixed(1)))
  .map(([x, y]) => `${x},${y}`);
const lines = points
  .slice(1)
  .map((p, i) => `<path d="M${points[i]}L${p}"/>`)
  .join('');
await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="100%" height="100%" fill="#fff"/><g stroke="#111" stroke-opacity=".24" stroke-width=".9">${lines}</g></svg>`,
  ),
)
  .png()
  .toFile('photo-review/hero-threads.png');

console.log(`Done: ${order.length - 1} threads, ${PINS} pins.`);
console.log('Check photo-review/hero-threads.png. The face must be easy to recognise.');
