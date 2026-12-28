# DESIGN.md: joekarlsson.com

The look of this site, its diagrams and Joe's personal videos is **Pink Scribble**: black paper, one hot pink (`#ff4fd8`), Anton shouting in caps, and crayon marks that never sit still. A graphic magazine somebody drew on, not a zine and not a UI kit.

The full design system is [`brand/PINK-SCRIBBLE.md`](brand/PINK-SCRIBBLE.md). Read it before any visual change. Where to find each part:

| You need                                     | Section in PINK-SCRIBBLE.md             |
| -------------------------------------------- | --------------------------------------- |
| What the look is and isn't                   | 1                                       |
| Paper, crayon, pink pictures                 | 2. Materials and rendering              |
| Colors                                       | 3. Colour                               |
| Fonts and type rules                         | 4. Type                                 |
| Animation and boil                           | 5. Motion                               |
| Signature moves                              | 8                                       |
| What Joe has turned down (don'ts)            | 9. Pitfalls                             |
| Which file implements what                   | 10. Engine                              |
| What may vary                                | 11. Room to vary                        |
| Buttons, links, inputs, nav and their states | 12. Components and their states         |
| Ready-to-paste prompts                       | 13. Example prompts                     |
| Known gaps and open questions                | 12 (Known gaps), Open questions for Joe |

## Responsive behavior

PINK-SCRIBBLE.md doesn't cover screen sizes, so they're here. Breakpoints are Tailwind's defaults (`sm` 40rem, `md` 48rem, `lg` 64rem); 48rem is the one that matters.

- **Column:** every page uses `PAGE_CONTAINER` (`src/utils/ui.ts`): centered, at most 72rem (1152 px), 16 px gutters on phones, 28 px from `sm`. Full-bleed bands (homepage hero, tickers) run edge to edge.
- **Under 48rem (phones):**
  - The spine is hidden and the page gets its width (`--spine-w: 0`, `global.css`).
  - The nav becomes the JK logo, a Subscribe link and a pink MENU button that drops the links as 44 px rows (`Header.astro`). Subscribe leaves the bar while the menu is open or a post shows its section there.
  - Card walls stand straight instead of leaning.
  - The homepage skips the terminal card, Hot takes and the drawing board, and ends on two crayon drawings.
  - Crayon lines draw 1.5 times thicker. Heading links and in-line meta links get 44 px tap boxes.
  - `/blog` skips its header picture, and its rows are picture, date and topic, title.
  - `/reviews` skips its header picture and folds its filters behind a Filter button.
  - `/work` and Where to next switch to compact rows; ticker bands are hidden (`e2e/mobile.spec.ts`).
- **48rem and up:**
  - The section name runs up a 132 px spine on the left, and the page shifts right to make room. On an article the rest of the spine lists its main sections with the current one pink, and Subscribe sits at the foot (`SpineRail.astro`).
  - The nav shows the hand signature, every link and the Subscribe sticker, in a floating bar only as wide as they are (`Header.astro`).
  - Game and demo embeds load only at 48rem wide and 32rem tall (`embed-large` in `global.css`), so a sideways phone gets a link out instead.
- **`/reviews` poster wall:** 2 columns, 4 from 40rem, 6 from 75rem.
- **Under 64rem:** the homepage Shorts row scrolls sideways.
- **84rem and up:** headings show a `#` link in the margin.
- **Touch:** with `pointer: coarse`, every tap target is at least 44 px (`global.css`, `e2e/tap-targets.spec.ts`), and hover-only effects sit inside `@media (hover: hover)`.
- **Checked 2026-12-08:** `/`, `/blog`, `/reviews`, `/about` and `/work` don't scroll sideways at 320, 390, 1440 or 2560 px. At 2560 px the column stays 1152 px wide and the black paper fills the rest.

Joe's dated verdicts in [`DECISIONS.md`](DECISIONS.md) outrank both files. Values live in `src/styles/global.css` (`@theme`) and `src/utils/ui.ts`; this file only points.
