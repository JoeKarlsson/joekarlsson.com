# Humanizer pass

Core file (`.claude/blog-core.md`). The review agents only suggest edits. The humanizer pass is the step that rewrites the draft so it reads like a person wrote it, using the global `humanizer` skill (`~/.claude/skills/humanizer/SKILL.md`, source `~/claude-skills/.claude/skills/humanizer`).

## When it runs

Once on the finished draft, after the reviewers' fixes are in and before Joe first sees it. After each round of Joe's edits it runs again on the changed paragraphs only (step 4), never the whole draft (Joe, 2026-12-18: review once on the finished draft). It is the skill's whole process: fact ledger, voice calibration against a voice sample, rewrite, rubric loop with the quotable-line cap, fact diff. The `ai_tells.py` scanner, Vale and `blog-voice-reviewer` don't count as the humanizer. Why it never gets skipped: on the recording-setup-tour post (2026-11-09) only the scanner and the voice reviewer ran, the draft reached Joe with a joke and an opinion he never said, and he asked "Wait, why did that not run? That needs to happen every time for these blog posts."

## Locked

- Every heading's wording, the primary keyword's words and position in the intro (the sentence around them can change), tables, images, code blocks, every link and URL, and any structure the site requires (adapters list theirs).
- Facts, numbers, dates, hedges, quotes and citations. Add no new claims.
- Length: net word count stays flat or goes down.
- Every section. A scoped pass touches only the sections it was given. Before reporting, list the headings before and after the pass; a heading missing afterward is a failure to fix, never a cut. (2026-11-18: a scoped pass on a CData post deleted the whole limits section next to the one it was editing, and it reached the Word build before anyone noticed.)

## Every line a reader sees is in scope

The pass covers everything a reader can see, not only the body: the TL;DR, FAQ answers, figure and video captions (`figcaption`), image and video alt text, margin-note words, the newsletter ask line and meme captions. Their facts stay; their wording is the job like any paragraph's. A caption says what's happening or why it matters in a plain sentence, never a stub label ("The cat, listening.") or a restatement of the picture. Why: Joe, 2026-12-15: "Why would the humanizer skip the TLDR?... it should also... do like the little figure diagrams below them. They're always read so badly... They better be doing like the FAQs and other stuff."

## Unlocked: rhythm is the job

Everything else in the body: sentence length and order, how sentences join, paragraph breaks, merging or splitting paragraphs, and cutting a sentence or paragraph that repeats an earlier point or only warms up. Rhythm is where a draft reads as AI, so a pass that only swaps words has not done the job. Never tell the pass to lock structure beyond the list above; if a prompt asks for that, say so in the report and work on rhythm anyway. Why: on 2026-11-18 a humanizer told to lock structure made 7 line edits to a tutorial that Joe then said "reads super AI".

Fix a tell by cutting it or saying the thing plainly, never by adding a joke, a fragment or a feeling.

## Steps

1. Find every line a skeptical reader could quote as proof the post is AI-written, and rewrite those first (the quotable-line cap).
2. Work through the rest: performed candor, staged reveals, quotable closers, "X, not Y" contrasts, rule-of-three lists, stacked anaphora, announcement and section-preview lines, brochure phrasing, and uniform paragraph rhythm. Leave lines that already sound human alone.
3. **Rhythm across the draft.** Read the last sentence of every paragraph on its own: if most are punchlines, morals or reversals, make most of them plain. Where three or more sentences in a row run about the same length, or paragraphs and sections all run the same size, vary them because the thoughts differ, not to make a beat.
4. **Revision rounds.** Name the paragraphs Joe already approved: fix only confirmed tells in them and copy the rest exactly, so a re-run never churns text he signed off on. When Joe says the draft reads as AI, the fix is structure and rhythm, not words: run step 3 on the whole draft with his complaint as the brief.
5. **Cut overexplaining (Joe, 2026-11-24: "overexplaining is such an AI tell").** Don't tell readers what they can already see: a chart caption or sentence that restates the chart ("Pink: the only words of the draft said on screen"), a line pointing at the title's own device ("That's the asterisk in the title"), "Here's what the chart shows". Trust the reader and cut the line.
6. **Numbers say what they count, in one unit.** Every number names its subject ("kept 9% of its script", not "9%"), one unit throughout (percentages, not a mix of percentages and 0.21-style decimals), and no paragraph strings several numbers together. Statistics like correlations go in a margin note, explained in words. Joe on a paragraph of ratings and correlations: "mindless data regurgitation... 9% of what?"
7. Run the skill's `scripts/ai_tells.py` on the draft (check its usage first) and fix the hits that are real. Number-dense lines of cited facts and required scaffolding lines are fine to leave.
8. Confirm there are no em dashes in the body.

## Voice sample

Calibrate to a sample of the author's own writing from before AI, and take the voice, not the format: rhythm, word choice and plain paragraph endings, never the sample's tics pasted in (in blind testing that read as imitation). Each site names its sample. Leave the author's own jokes and metaphors alone unless they're a hard tell, and list them for Joe instead of rewriting them.

## Report

```
## Humanizer pass: <post title>

Visible word count: <before> → <after>
Humanizer steps run: <fact ledger, voice calibration, rewrite, rubric loop, fact diff>

### Edits
1. [performed candor] "<before>" → "<after>"

### Left alone on purpose
- "<line>": <why it stays>
```

Tags: `[performed candor]`, `[staged reveal]`, `[quotable closer]`, `[X-not-Y]`, `[rule of three]`, `[announcement]`, `[brochure]`, `[rhythm]`, `[voice]`.

## Personal site only

- Run it with the Skill tool on `src/content/blog/{slug}.md` from `/blog-new` Phase 6a; the draft summary says which steps ran.
- Voice sample: `src/content/talks/an-introduction-to-iot-internet-of-toilets.md` (2020, written before Joe used AI for writing).
- In scope on this site (see **Every line a reader sees is in scope**): `tldr`, `faq` answers, `heroAlt`, `newsletterAsk`, `marginNotes` text, figcaptions and alt text. Locked: `title`, `seoTitle`, `shareTitle`, `description` (SEO-reviewed), FAQ questions, `cite:` and `quote:` link titles, and footnote markers.
