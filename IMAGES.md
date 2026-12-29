# Image Slots — Thread Arts by Manoj

Every photo on the site loads from `public/images/`. Dropping a file with the exact filename below into `public/images/` displays it automatically with no code change (restart or rebuild Vite after adding new files).

Until a real photo is supplied, the site displays a labelled placeholder box with the matching fixed aspect ratio. Do not use AI-generated people or misleading AI close-ups. Confirm permission from every person shown before launch.

| # | File name (`public/images/...`) | Section | Aspect / Shape | Recommended size | What photo is needed |
| :- | :--- | :--- | :--- | :--- | :--- |
| 1 | `hero-portrait.jpg` | Hero | `1:1` circle | `1200 × 1200 px` | Finished circular black-thread portrait on pure white inside a wide white round frame (red ribbon bow optional, matching hero mood). |
| 2 | `before-photo.jpg` | From photo to feeling (left half) | `1:1` circle | `1000 × 1000 px` | Original colour photo of a couple/person. **Must match the exact same photo and crop** as `after-thread.jpg`. |
| 3 | `after-thread.jpg` | From photo to feeling (right half) | `1:1` circle | `1000 × 1000 px` | Finished black-thread portrait made from `before-photo.jpg`. **Same framing/crop** so the 50/50 split aligns cleanly. |
| 4 | `occasion-partner.jpg` | Who is it for? (Card 1) | `4:5` rounded portrait | `800 × 1000 px` | Warm real photo of a couple or partner gift portrait. |
| 5 | `occasion-anniversary.jpg` | Who is it for? (Card 2) | `4:5` rounded portrait | `800 × 1000 px` | Real anniversary couple photo or finished anniversary thread portrait. |
| 6 | `occasion-birthday.jpg` | Who is it for? (Card 3) | `4:5` rounded portrait | `800 × 1000 px` | Real birthday gift moment or solo portrait thread art. |
| 7 | `occasion-wedding.jpg` | Who is it for? (Card 4) | `4:5` rounded portrait | `800 × 1000 px` | Real bride-and-groom photo or wedding thread portrait. |
| 8 | `occasion-long-distance.jpg` | Who is it for? (Card 5) | `4:5` rounded portrait | `800 × 1000 px` | Real portrait suitable for a long-distance gift. |
| 9 | `occasion-memory.jpg` | Who is it for? (Card 6) | `4:5` rounded portrait | `800 × 1000 px` | Real cherished family, friendship, or keepsake photo/portrait. |
| 10 | `process-1-photo.jpg` | How it works (Step 1) | `16:9` rounded landscape | `960 × 540 px` | Real example of a clear customer photo before turning it into thread art. |
| 11 | `process-2-confirm.jpg` | How it works (Step 2) | `16:9` rounded landscape | `960 × 540 px` | Flat-lay or phone/chat beside a round white frame showing confirmation details. |
| 12 | `process-3-making.jpg` | How it works (Step 3) | `16:9` rounded landscape | `960 × 540 px` | Real photo of Manoj winding black thread onto a circular portrait frame. |
| 13 | `process-4-gift.jpg` | How it works (Step 4) | `16:9` rounded landscape | `960 × 540 px` | Real packed gift box with ribbon ready to open. |
| 14 | `thread-closeup.jpg` | Yes, it's real thread (strip) | `3:2` rounded landscape | `900 × 600 px` | Real macro close-up showing black threads wound around pins along the white frame edge. |
| 15 | `reel-1-crying-woman.jpg` | Reactions (Reel 1, full-width) | `4:5` rounded portrait | `960 × 1200 px` | Real cover frame from reel `Dg_yOl-stVq` (woman reacting emotionally to the gift). |
| 16 | `reel-2-friends-park.jpg` | Reactions (Reel 2) | `4:5` rounded portrait | `800 × 1000 px` | Real cover frame from reel `DVsK6XWEZE9` (two friends holding portrait in a park). |
| 17 | `reel-3-couple-parcel.jpg` | Reactions (Reel 3) | `4:5` rounded portrait | `800 × 1000 px` | Real cover frame from reel `DgO8WDdMwRN` (couple opening the parcel). |
| 18 | `reel-4-cafe-table.jpg` | Reactions (Reel 4) | `4:5` rounded portrait | `800 × 1000 px` | Real cover frame from reel `DhZt9iBMHy-` (portrait resting on a cafe table). |
| 19 | `reel-5-handle-with-care.jpg` | Reactions (Reel 5) | `4:5` rounded portrait | `800 × 1000 px` | Real cover frame from reel `DUcnsy9EQma` ("Handle with care" shipping box). |
| 20 | `manoj-photo.jpg` | Meet Manoj | `4:3` rounded landscape | `1200 × 900 px` | Real candid portrait of Manoj with his thread art or in his workspace. |

## Notes
- **Order Form preview circles (Steps 1, 2, 3):** These intentionally show a labelled upload/preview slot in this stage. When form logic is built, the user's chosen photo will preview locally in the browser and never leave their device.
- **File formats:** `.jpg`, `.jpeg`, `.png`, or `.webp` are all supported as long as the filename matches the table above (keep `.jpg` recommended for fast loading on mobile).
- **Performance:** Keep images compressed (ideally under ~200 KB for cards and ~350 KB for the hero portrait) for Instagram's in-app Android browser.
- **Loading strategy:** Only `hero-portrait.jpg` loads eagerly; every image below the hero uses `loading="lazy"`.
