# Khalidopia website — provisional design direction

**Current direction — 2026-10-25: light editorial pages with template-style photographic heroes.**

The owner’s latest instruction supersedes the charcoal UI direction below. Use the [Margin(s) Studio](https://margins-studio.framer.website/studio) hero composition: full-bleed photos, large centered cream titles, small monospace labels, fine guides and camera-frame corners. **Gradients belong on surrounding page backgrounds, not on hero sections.** Hero images use a restrained uniform contrast scrim with no gradient wash.

- Home contains consecutive category heroes, in this exact order: Weddings, Portraits, Videos, Events. Remove the generic introduction and home album grid. Each hero opens its dedicated collection.
- Collections and albums sit on warm, light backgrounds with soft sage/peach background gradients. Album card titles are 18px; album detail titles are 30–54px. Photography remains unfiltered.
- Only Weddings retains albums, with links to its collection and directly home plus previous/next album navigation. Portraits and Events show image grids directly, sorted by natural filename order across source folders; Videos shows films directly. The primary Collections link opens `/collections/`. All collection links work without JavaScript.
- Navigation reads Home / Collections / Studio / Contact. Keep existing collection, album and About URLs.
- No owner email in public text, links, metadata, browser code or built output. Inquiries POST to a private backend; service setup remains pending by owner choice.
- Slight first-view reveals: WAAPI opacity and 8px translation for 300ms using the shared ease-out token. Visible image parallax uses a native scroll timeline and ±18% translation with 60% image overscan on desktop and mobile; browsers without ViewTimeline use a batched passive-scroll transform fallback. Reduced motion restores static imagery. Other pages use 500ms opacity reveals with 60ms stagger (maximum delay 180ms); photos reveal when loaded and visible. Content remains available without JavaScript, and reduced motion skips/cancels these reveals. Normal scrolling remains intact.
- Use original Khalidopia photos. The Videos hero uses a local preview still while real film selections are pending; do not present it as a playable film. Do not import the template’s media, client claims or copy.

The following earlier proposals are retained as decision history and no longer govern the visual treatment.

## Inputs and guardrails

- Domain: `https://khalidopia.com/`.
- The owner provided 220 JPEGs under the local, Git-ignored `Photos/` folder and confirmed public-use rights/consent. The exact projects, image selections, captions, and per-project consent scopes still need to be recorded before publication.
- Three images from one wedding folder are used only to compare layouts: `Photos/weddings/BKemal/A7403422.jpg` (close portrait), `A7403405.jpg` (full portrait with surrounding space), and `A7403519.jpg` (two-person portrait). Keep the originals local; final output must use approved, optimized renditions.
- Intended public categories remain weddings and events; portraits are not a public category in the current brief.
- Do not invent names, locations, dates, testimonials, prices, service claims, or copy. Any text shown as `[owner-supplied copy]` is a placeholder.
- Motion is optional. Prefer static image-first layouts; honor reduced motion and keep navigation usable without JavaScript.

## Reference study

These public sites are references for individual patterns only, not templates to copy:

| Reference | Observed pattern | Useful takeaway | Avoid |
| --- | --- | --- | --- |
| [KT Merry](https://ktmerry.com/) | Editorial typography and photography-led sections with clear portfolio/about paths. | Give the work a strong first impression and make navigation obvious. | Repeating promotional copy or adding unrelated education/shop content. |
| [Greg Finck](https://www.gregfinck.com/) | Direct portfolio navigation and image-led wedding stories with restrained labels. | Let curated project sequences carry the narrative; keep titles and context quiet. | A dense image wall with no useful project context. |
| [Jose Villa](https://www.josevilla.com/) | A compact image collage and a visible contact path. | Keep inquiry discoverable and use varied image crops. | A collage that makes every image compete at once. |

No reference site's copy, images, logo, or distinctive composition should be reproduced.

## Shared image studies

All three directions use the same three local photos listed above:

1. **Full:** one portrait image, with the close portrait as the lead; retain the face and bouquet in the crop.
2. **Pair:** full portrait beside the two-person portrait on desktop; stack in that order on mobile.
3. **Offset:** full portrait as the large anchor and close portrait as the smaller counterpoint; avoid cropping faces or the bouquet.

The photo set has bright whites, cool window blues/greens, and warm skin tones. Crops should preserve those highlights without turning the page into a stark white-on-white surface.

## Direction A — Quiet editorial (recommended)

**Feel:** intimate and polished, with generous breathing room and photography leading the story.

- **390px rough layout**

  ```text
  [KHALIDOPIA                         MENU]
  [       portrait, 60–65svh           ]
  [ WEDDINGS / EVENTS                  ]
  [ [owner-supplied headline]          ]
  [ VIEW SELECTED WORK  →              ]
  [ story title / approved details     ]
  [ full image                         ]
  [ inquiry link                       ]
  ```

- **1440px rough layout:** narrow utility/header row; first viewport split into a text column (about 4/12) and tall portrait (about 8/12), with the image aligned to the right edge. Continue into an offset story sequence, then a quiet inquiry close.
- **Hero:** use the close portrait in a tall, contained frame rather than forcing it into a desktop-wide crop. Keep the message short and owner-supplied.
- **Gallery compositions:** Full = single tall image with generous side margins; Pair = two equal images with a modest gutter; Offset = broad portrait plus smaller image aligned to its lower edge.
- **Type sample:** Newsreader for display headings; DM Sans for navigation, labels, and body. Both are available from Google Fonts under SIL Open Font License 1.1: [Newsreader license](https://raw.githubusercontent.com/google/fonts/main/ofl/newsreader/OFL.txt), [DM Sans license](https://raw.githubusercontent.com/google/fonts/main/ofl/dmsans/OFL.txt).
- **Palette:** warm paper `#F4F1EB`, ink `#202B2B`, muted blue-green `#315B60`, and restrained stone `#B9AA98`. Verify against final approved photos.
- **Motion:** no automatic hero animation. If approved, use only a brief opacity reveal for page content; no parallax or forced scroll effects.

## Direction B — Gallery-first

**Feel:** the work is immediately browsable; minimal editorial framing.

- **390px rough layout**

  ```text
  [KHALIDOPIA                         MENU]
  [ WEDDINGS   EVENTS                 ]
  [ close portrait, full width         ]
  [ project title / approved details  ]
  [ full portrait                      ]
  [ two-person portrait                ]
  [ VIEW ALL WORK                      ]
  ```

- **1440px rough layout:** compact header and category links above a two-column image grid. Start with the full portrait spanning one column; alternate the other two images in a calm, asymmetrical rhythm. Project names appear directly below each story group.
- **Hero:** a large image-first opening, followed immediately by category discovery; avoid text over the bright subject.
- **Gallery compositions:** Full = single image occupying one grid column; Pair = two same-size columns; Offset = one image twice the width of the adjacent image, with aligned bottoms.
- **Type sample:** IBM Plex Serif for project titles and IBM Plex Sans for interface/body. IBM Plex Serif is available under SIL Open Font License 1.1: [license](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexserif/OFL.txt). IBM Plex Sans license must be verified before implementation.
- **Palette:** soft white `#FAF9F6`, near-black `#242626`, cool slate `#667A7C`, and a subtle warm-gray rule. Check contrast and avoid relying on color alone for filters.
- **Motion:** no animated grid rearrangement; focus and hover states are limited to a short underline/opacity change.

## Direction C — Documentary sequence

**Feel:** candid and human, with deliberate contrast between quiet portraits and lively moments.

- **390px rough layout**

  ```text
  [KHALIDOPIA                         MENU]
  [ WEDDINGS / EVENTS                  ]
  [ [owner-supplied headline]          ]
  [ close portrait                     ]
  [ small story label                  ]
  [ full portrait                      ]
  [ two-person portrait                ]
  [ INQUIRE                            ]
  ```

- **1440px rough layout:** dark ink header and page ground; an image-led story sequence alternates one large portrait with a paired frame. Small labels sit outside images rather than overlaying faces. Return to a light surface for the inquiry section.
- **Hero:** use the full portrait with its surrounding negative space, keeping the image uncropped where practical; dark framing is only a backdrop, not a filter on the photography.
- **Gallery compositions:** Full = image spanning most of the content width; Pair = two portraits with a narrow divider; Offset = large image followed by a smaller, left-aligned response frame.
- **Type sample:** Newsreader for expressive display text; DM Sans for functional labels and body. Both are available under SIL Open Font License 1.1 (links above).
- **Palette:** deep ink `#182425`, warm white `#F6F3ED`, pale blue-gray `#AABFC0`, and a restrained brass `#A88658`. Maintain readable contrast and keep image colors unaltered.
- **Motion:** static image sequence is preferred. No autoplay video, scroll-triggered movement, or animated cursor effects.

## Owner sign-off

**Working preference recorded 2026-10-23:** The owner prefers **Direction B — Gallery-first / Modern Art Gallery**, refined with an Apple-inspired interaction and visual language: system typography, calm neutral surfaces, precise spacing, restrained blue action accents, touch-first controls, subtle material depth, less copy, and a stronger image/film emphasis. Use soft near-neutral gradients for atmosphere rather than empty flat neutrals. Keep the homepage straightforward: static hero, visible image grid, simple vertical scrolling, clickable project cards, and a focused film section. Avoid nested swipe galleries, book-opening, pointer tracking, looping motion, and Three.js for the initial experience. This is a prototype preference, not production approval.

**Portrait crop rule:** image records may carry a `focalPoint` from 0–100 on each axis. Portrait cards default to an upper-frame crop (`y: 12`) when no custom focal point is recorded, preserving faces before lower-body detail. Final art direction should review each selected image and override the default where needed.

Choose one direction or request changes:

- [ ] A — Quiet editorial (recommended)
- [x] B — Gallery-first (Apple-inspired refinement)
- [ ] C — Documentary sequence

Before production UI starts, confirm:

- [ ] First-screen impression and image treatment
- [ ] Work discovery and wedding/event filtering
- [ ] Project storytelling and image sequence
- [ ] Film viewer approach (only if approved film assets exist)
- [ ] Inquiry path and tone
- [ ] Per-project image selection and documented consent scope

**Until this is explicitly approved, all directions remain provisional and no production UI or public media output should be built.**
