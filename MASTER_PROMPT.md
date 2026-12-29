# Thread Arts by Manoj: master brief

This file explains the brand, what each section does and how it moves. The look
comes from `stitch-export/`. Build only the stage you are asked for.

## Brand
- Thread Arts by Manoj, Instagram @thread_arts_manoj.
- A customer's photo is recreated by hand as a large circular portrait: dense
  black thread on white, in a wide white round frame.
- Sold as an emotional gift for partners, couples, friends and family.
- Orders come through WhatsApp and Instagram DM.
- The brand's own lines: "Every picture holds a story", "Memories made
  timeless", "Not just art, it's an emotion", "Unique gifts for your pure
  emotions", "DM to order your memory".
- What buyers ask most on Instagram: the price. One also asked "Is this real".
  Both answers must be easy to find.

## Core idea: one thread, one memory
A single purple thread travels down the page as the visitor scrolls, and ties
into a bow at the final order button. The page should feel like watching the
artwork being made, then watching someone receive it.

## Tone
Warm, romantic, simple English for Indian Instagram users. Short sentences.
Never corporate.

## Links
- WhatsApp: https://wa.me/918749041522 (to be confirmed by Manoj)
- Instagram: https://www.instagram.com/thread_arts_manoj/
- Reels:
  1. Crying woman: https://www.instagram.com/thread_arts_manoj/reel/Dg_yOl-stVq/
  2. Two friends in a park: https://www.instagram.com/thread_arts_manoj/reel/DVsK6XWEZE9/
  3. Couple with parcel: https://www.instagram.com/thread_arts_manoj/reel/DgO8WDdMwRN/
  4. Portrait on a cafe table: https://www.instagram.com/thread_arts_manoj/reel/DhZt9iBMHy-/
  5. Handle with care box: https://www.instagram.com/thread_arts_manoj/reel/DUcnsy9EQma/

## Page order and behaviour
1. **Nav**: script logo and menu. Mobile opens a full-screen menu. Desktop shows
   links: Reactions, How It Works, Sizes, Reviews, FAQ, and "Order Your Memory".
2. **Hero**: headline, two buttons, "See sizes and prices" link, large portrait.
   "Watch Reactions" scrolls to the reactions section.
3. **Marquee**: slow, seamless loop. Pauses on hover.
4. **From photo to feeling**: draggable before/after circle. Works with touch,
   mouse and arrow keys. Both halves must use the same photo.
5. **Who is it for?**: swipeable cards. "Gift this" scrolls to the order form
   with that occasion selected.
6. **How your memory is made**: four steps joined by the thread.
7. **Yes, it's real thread**: small strip with a close-up of the threads.
8. **The moment they see it**: five reel cards. The crying woman is full width.
   Each card opens its reel in a new tab.
9. **Reviews**: swipeable cards with placeholders. No star ratings.
10. **Meet Manoj**: photo and story placeholders.
11. **Choose your size**: three cards. Choosing one selects it in the order form.
12. **Order your memory**: the 3-step order form below.
13. **FAQ**: accordion. "How much does it cost?" is first and open.
14. **Final section**: dark background, glowing thread heart and bow.
15. **Footer**: logo, links, current year added automatically.

A bottom bar with WhatsApp, Instagram and Order stays fixed on mobile. "Order"
scrolls to the order form.

## Order form
One card with 3 steps and a stitched progress line.
1. **Photo**: upload with a live circular preview in a white frame, shown in
   high-contrast black and white with a fine thread-line overlay. The photo
   never leaves the user's device. Label: "Preview only. Your final piece is
   made by hand."
2. **Details**: occasion, size, preferred date (no past dates), gift message
   shown on a small "For You" card.
3. **Finish**: name, city, order summary.

Rules:
- Going back never loses answers. Errors are gentle and appear beside the field.
- The last button opens WhatsApp with all answers in a neat, URL-encoded message.
- WhatsApp links cannot attach photos. Before opening WhatsApp, show: "Please
  attach your photo in the chat."

## Animations (animation stage only)
1. **Hero**: on canvas, fine black threads cross between pins around a circle and
   build the portrait in about 3 seconds, then fade into the real image. The
   headline and buttons are visible from the start.
2. **Page thread**: one purple line in the page margin draws itself with scroll.
   It never touches text, icons or buttons.
3. **Before/after circle**: moves by itself once when first seen.
4. **How it works**: each numbered circle fills with thread as it appears.
5. **Final section**: thread draws a heart, then ties a bow above the button.
6. **Headings and cards**: soft fade up. Accent words get a thread underline.
7. **Buttons**: small press effect. On desktop, cards lift slightly on hover.

If anything is slow on a mid-range Android phone, simplify it.

## Fixes to the Stitch design
- One shared bottom bar, not a copy per section. Fixed to the bottom with no gap
  below. 13px text, 16px icons, no wrapping. Hidden while the order form is on
  screen.
- Swipeable card rows have 24px left padding, so the first card lines up with the
  heading.
- Order form steps 1 and 3 may be missing. If so, design them to match step 2.
- Replace all AI-generated people with labelled image slots.

## Placeholders to fill before launch
- WhatsApp number confirmation
- Sizes, prices, price range and what is included
- Making and delivery time
- Shipping areas and charges
- Payment method
- 3 to 6 real reviews with name and occasion
- Manoj's photo and his story in his own words
- Logo file
- Real portraits, reaction photos and reel covers, with permission from the
  people shown