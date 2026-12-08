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

Joe's dated verdicts in [`DECISIONS.md`](DECISIONS.md) outrank both files. Values live in `src/styles/global.css` (`@theme`) and `src/utils/ui.ts`; this file only points.
