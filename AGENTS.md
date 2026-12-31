# Thread Arts by Manoj: project rules

## Project
One-page landing site for a handmade thread-portrait gift brand. The goal is to
make visitors feel something, then order on WhatsApp.

## Which file decides what
1. `stitch-export/` decides the look. Use the screenshots as the visual target
   and the HTML for exact colours, sizes and text. Never edit or delete
   anything in this folder.
2. This file decides the technical rules.
3. `MASTER_PROMPT.md` explains the brand, section behaviour and animations.

If they disagree on looks, `stitch-export/` wins. The exceptions are the rules
in this file and the "Fixes to the Stitch design" list in `MASTER_PROMPT.md`.

## Tech
- React + Vite + TypeScript + Tailwind CSS.
- GSAP ScrollTrigger and Lenis, added only in the animation stage.
- No backend, no database, no login, no API keys.
- Clean, reusable components, one per section. Do not paste exported HTML in.

## Content
- All text, prices, sizes, links and the WhatsApp number live in
  `src/content.ts`. Never hardcode them in components.
- Keep `[BRACKET]` placeholders exactly as written until real details arrive.
- Never invent prices, reviews, ratings, order counts, delivery times or claims.

## Images
- Do not use AI-generated people/faces. AI images may show hands and forearms,
  never faces, and must never be presented as customer photos or reviews. Use
  labelled slots with fixed aspect ratios, for example
  `[PHOTO: couple opening parcel]`.
- Real images load from `public/images/`. Replacing a file must not need a code
  change.
- Every image needs alt text. Lazy-load everything below the hero.

## Layout
- Mobile first at 390px, then 768px and 1440px. It must also work at 360px.
- Most visitors come from Instagram's in-app browser on Android phones.
- No sideways page scrolling at any size.
- Desktop needs a proper layout, not a stretched phone screen.

## Animation
- Animate only transform, opacity, SVG strokes and canvas. No layout shift.
- Respect `prefers-reduced-motion` with a calm, static version.
- The page must be readable and usable even if an animation fails.

## Accessibility
- Semantic HTML, visible focus states, full keyboard use, WCAG AA contrast.
- Touch targets at least 44px high. Form fields have visible labels.

## How to work
- Do only the stage you are asked for. Do not start the next one early.
- Show a short plan before large changes and wait for approval.
- After each task, check it in the browser at 390px and 1440px and fix any
  problems before saying it is done.
- Report honestly: list anything unfinished, untested or different from the
  design.