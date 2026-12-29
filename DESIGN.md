# Design System — Thread Arts by Manoj

Extracted from `stitch-export/` (`1._hero`, `2._occasions_process`, `3._proof`, `4._order`, `4c._order_step_3`) and extended with the approved fallback specs for Order Step 1, FAQ, Final dark section, and Footer.

## Colours

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `ivory` | `#FAF6F0` | Primary page background, FAQ, Footer, bottom bar, input fields, unselected chips |
| `surface` | `#FFFFFF` | Card surfaces, portrait frame, icon button background, secondary badges |
| `surface-warm` | `#F4F0EA` | Placeholder photo slot background, subtle hover states |
| `ink` | `#111111` | Primary text, headings, secondary button border, selected chips, Final section background |
| `ink-muted` | `#4A4A4A` | Body copy, eyebrows, captions, secondary metadata |
| `ink-subtle` | `#C9C6C0` | Dashed borders (`border-dashed`), stitched dividers, underline decorations |
| `thread-purple` | `#8B2FC9` | Primary gradient start, margin thread motif, accent underline, active progress bars, Final heart glow |
| `thread-magenta` | `#D63384` | Primary gradient end (buttons, marquee, featured size card border) |
| `ribbon-red` | `#D7263D` | Featured size bow accent, "For You" card wax seal dot |
| `detail-gold` | `#C9A227` | Bow knot, progress indicator dot, "For You" card dashed border, Handmade badge icon/border |
| `on-ink` | `#FAF6F0` | Text on `#111111` surfaces (selected chips, Final dark section) |
| `on-gradient` | `#FFFFFF` | Text on purple-to-magenta gradients |

### Gradients
- **Primary thread gradient:** `linear-gradient(to right, #8B2FC9, #D63384)` (`from-thread-purple to-thread-magenta`).
- Used on: primary pill CTAs, tilted marquee ribbon, featured size card border (`4px` outer padding frame), and the Final section CTA.

### Surface texture
- **Paper grain:** `background-image: radial-gradient(rgba(17, 17, 17, 0.03) 1px, transparent 0); background-size: 16px 16px;`
- Applied to the main ivory page canvas (not on `#111111` Final close section).

## Typography

| Role | Font Family | Fallback | Weight(s) |
| :--- | :--- | :--- | :--- |
| `headline` | `Playfair Display` | `Georgia, serif` | `500` (regular & italic; accent words use `italic font-normal`) |
| `body` | `Manrope` | `system-ui, sans-serif` | `400`, `600` |
| `label` | `Manrope` | `system-ui, sans-serif` | `600` |
| `script` | `Pinyon Script` | `cursive` | `400` |

### Type Scale

| Token | Size | Line Height | Letter Spacing | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `headline-hero` | `40px` | `44px` | `-0.8px` | `500` | Hero `h1`, major section `h2` headings (`Who is it for?`, `How your memory is made.`, `The moment they see it.`, `Loved, gifted, remembered.`, `Meet Manoj.`, `Choose your size.`, `Order your memory.`, `Questions, answered.`) |
| `headline-section` | `32px` | `36px` | `-0.5px` | `500` | Compact section `h2` (`From photo to feeling.`), Final section heading |
| `headline-card` | `22px` | `28px` | `-0.2px` | `500` | Card titles, FAQ question headings, Order summary heading |
| `body-lg` | `18px` | `28px` | `0px` | `400` | Review quotes, size prices (`font-semibold tabular-nums`) |
| `body-md` | `16px` | `25px` | `0px` | `400` | Standard body copy, inputs, step descriptions, placeholders |
| `label-button` | `16px` | `20px` | `0.1px` | `600` | Buttons, chips, nav links, action links, labels |
| `label-eyebrow` | `12px` | `16px` | `1.8px` | `600` | Uppercase eyebrows (`CUSTOM HANDCRAFTED THREAD ART`, `MANOJ`, `ORDER SUMMARY`) |
| `script-logo` | `30px` | `32px` | `0px` | `400` | Brand script logo (`Thread Arts`), Manoj signature |
| `script-note` | `22px` | `26px` | `0px` | `400` | `"For You"` gift card label |
| Bottom bar text | `13px` | `16px` | `0px` | `600` | Fixed mobile bottom bar labels (Stitch fix override) |

## Spacing & Layout

| Token | Value | Usage |
| :--- | :--- | :--- |
| `gutter-xs` | `4px` | Tight gaps, micro padding |
| `gutter-sm` | `8px` | Between stacked buttons, reel grid gaps, card inner padding |
| `gutter-md` | `16px` | Default component gap, card padding, header bottom padding |
| `gutter-lg` | `24px` | Card interior padding (elevated/form/size cards), section internal spacing |
| `gutter-xl` | `32px` | Main vertical padding |
| `section` | `48px` | Vertical rhythm between sections on mobile (scaled up to `80px–96px` on desktop) |
| `page-margin` | `24px` | Horizontal outer margin on mobile (`px-6`), matching swipeable row `pl-6` alignment |

### Breakpoints
- **Mobile-first:** `360px` minimum, designed primarily for `390px` (Instagram in-app browser on Android).
- **Tablet:** `768px` (`md:`) — 2-column grids where appropriate, relaxed max width.
- **Desktop:** `1440px` (`lg:` / `xl:`) — container centered at `max-w-[1200px]` with horizontal padding, full top navigation bar, two-column hero, side-by-side Meet Manoj, grid layout for Occasions / Reviews / Sizes, and balanced centered Order card with contextual summary column where helpful.

## Radii

| Token | Value | Usage |
| :--- | :--- | :--- |
| `sm` | `8px` | Small corners |
| `md` | `12px` | Photo frames inside cards, inputs, textareas, Order summary inner box, "For You" card |
| `card` | `20px` | Standard cards, reel cards, Order form card |
| `pill` | `9999px` | Buttons, chips, badges |
| `full` | `9999px` | Circular portraits, menu button, play icons, numbered process circles |

## Shadows & Borders

- **Signature dashed border:** `1px dashed #C9C6C0` (`border border-dashed border-ink-subtle`) used on cards, chips, inputs, image slots, dividers, bottom bar top edge, and hero portrait outer ring.
- **Featured size card bow badge:** `1px solid #D7263D` on white pill.
- **Handmade badge:** `1px dashed #C9A227` on ivory pill.
- **Card shadow:** `0 10px 28px rgba(17, 17, 17, 0.05)`
- **Hero portrait shadow:** `0 14px 36px rgba(17, 17, 17, 0.08)`
- **Before/After circle shadow:** `0 12px 32px rgba(17, 17, 17, 0.06)`
- **Primary gradient CTA shadow:** `0 8px 20px rgba(139, 47, 201, 0.22)`
- **Marquee ribbon shadow:** `0 8px 24px rgba(139, 47, 201, 0.18)`
- **Featured size card shadow:** `0 12px 28px rgba(139, 47, 201, 0.14)`
- **Final dark heart glow:** subtle radial/drop-shadow in `#8B2FC9` (`rgba(139, 47, 201, 0.45)`).

## Components & Accessibility

- **Touch targets:** minimum `44px` height on every button, chip, nav item, accordion toggle, and bottom bar action (`min-h-[44px]`; primary/secondary CTAs and form inputs `min-h-[52px]`).
- **Icons:** crisp inline SVGs only (no icon font dependency, zero CLS).
- **Focus states:** high-contrast visible `focus-visible:outline` in `#8B2FC9` with `2px` offset.
- **Bottom bar (Stitch fix):** single shared fixed bar at bottom on mobile (`md:hidden`), `13px` labels, `16px` inline SVG icons, no text wrapping, zero gap below (`safe-area-inset-bottom` respected), hidden automatically while `#order` is visible in the viewport.
- **Swipeable rows (Stitch fix):** `pl-6 pr-6` so the first card lines up cleanly with the heading at `24px`.

## Transitions (Non-animation stage)
- `state-change`: `150ms ease-out` (hover/focus colors)
- `surface-enter`: `250ms cubic-bezier(0.2, 0, 0, 1)`
- No GSAP, Lenis, scroll-triggered reveals, or canvas animation in this build stage.
