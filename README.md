# Thread Arts by Manoj

A one-page landing site for handmade circular thread portrait gifts, designed to make visitors feel the gift and order easily on WhatsApp.

## 1. Run the site locally

Make sure **Node.js** (version 20 or newer) is installed.

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (usually `http://localhost:5173`).

To test the production build:

```bash
npm run build
npm run preview
```

## 2. Change text, prices, links, and launch status

Almost everything you will ever edit lives in one file: **`src/content.ts`**.

- **Brand links & phone number:** `SITE.whatsappUrl`, `SITE.instagramUrl`, `SITE.siteUrl`
- **Public launch switch:** `SITE.isLive`
  - `false` (test version): adds `<meta name="robots" content="noindex, nofollow">` (while keeping `robots.txt` open so WhatsApp and Instagram can still read the link preview) and shows a small **"Test version"** label in the footer.
  - `true` (public launch): removes `noindex`, allows search engines, and hides the **"Test version"** label.
- **Prices & sizes:** `SIZES.options` and `ORDER_FORM.step2.sizes`
- **Minimum days needed for orders:** `ORDER_FORM.minimumDaysNeeded` (currently `1`, allowing tomorrow onwards while Manoj confirms each date on WhatsApp)
- **Occasions, process steps, reels, reviews, Manoj's story, FAQs:** edit the matching blocks in `src/content.ts` and keep all formatting neat.

Never invent prices, reviews, or delivery promises — replace `[BRACKET]` placeholders with real confirmed details only.

## 3. Add real photos (`npm run photos`)

1. Check **`IMAGES.md`** for the exact slot names and recommended sizes (for example `hero-portrait`, `manoj-photo`, `reel-1-crying-woman`).
2. Put your original photos inside the **`raw-photos/`** folder using those exact names (for example `raw-photos/hero-portrait.jpg` or `raw-photos/manoj-photo.png`).
   - `raw-photos/` is **ignored by git**, so private/original customer photos are never uploaded to GitHub.
   - Your originals in `raw-photos/` are **never modified**.
3. Run:

```bash
npm run photos
```

What this script does:
- Accepts **JPG, PNG, WebP, and HEIC** (automatically uses `heic-convert` on Windows when needed).
- Removes location (GPS) and other hidden metadata from every output photo.
- Crops and compresses each photo into **`public/images/<slot>.jpg`**.
- Warns you if an original photo is smaller than the recommended size.
- Keeps the default hero thread heart in **`src/data/heroThreadPattern.ts`** untouched.

### Regenerating the hero thread pattern (optional)

By default, the hero canvas weaves the **thread heart** and then fades into `public/images/hero-portrait.jpg`. If you later add a high-contrast straight-on portrait on a clean white background and want to regenerate the thread pattern from that photo, run:

```bash
npm run photos:hero-pattern
```

Always check that the generated pattern looks like the face. To switch back to the default thread heart at any time, run:

```bash
node scripts/generate-hero-threads.mjs
```

### Adjusting crop position so faces aren't cut off

Open **`photos.config.json`** and change `"position"` for that photo, then re-run `npm run photos`. Useful values:
- `"attention"` (default smart focus on faces/subjects)
- `"top"` / `"north"` (keeps heads/faces near the top)
- `"centre"` / `"center"`
- `"bottom"` / `"south"`
- `"left"` / `"west"` or `"right"` / `"east"`

The site detects files in `public/images/` automatically — just restart `npm run dev` or run `npm run build`.

## 4. Run the launch check (`npm run check:launch`)

Before switching `SITE.isLive` to `true` and launching publicly, run:

```bash
npm run check:launch
```

It lists:
- Every remaining `[BRACKET]` placeholder (with file and line number)
- Every missing photo in `public/images/` (and `public/og-image.png`)
- Any unconfirmed settings (`isLive`, `siteUrl`, `minimumDaysNeeded`, `whatsappUrl`)

It **fails (exit code 1)** if anything is still missing, and passes only when everything is ready.

> **Before launch note:** Mobile speed (Total Blocking Time and real-world scrolling) still needs checking on a real mid-range Android phone (and via PageSpeed Insights on the deployed URL).

## Project folders

- `src/content.ts` — all copy, links, sizes, placeholders, and `isLive`
- `src/components/` — one clean component per section
- `public/images/` — final compressed website photos
- `public/og-image.png` — `1200×630` link share preview image
- `raw-photos/` — your local original photos (ignored by git)
- `photos.config.json` — crop settings for `npm run photos`
- `scripts/` — offline tools (`process-photos.mjs`, `generate-hero-threads.mjs`, `check-launch.mjs`)
- `stitch-export/` — original design reference (do not edit or delete)
