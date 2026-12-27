---
name: design-review
description: Deep design critique of one joekarlsson.com page or component, only when Joe asks for it by name ("/design-review", "deep design critique"). Runs four isolated reviewers in parallel (a design-director critique scored on Nielsen's heuristics, the Impeccable detector's findings sorted into real, deliberate and false positive, a motion review in Chromium and WebKit, a typography review against 57 sources) and merges them into one numbered report. A routine "review this page/design" or the pre-ship check is the global design-reviewer agent (CLAUDE.md, Reviews before shipping), not this skill.
---

# Design review

Four reviewers look at the same page without seeing each other's work, then you merge them. The split matters: a detector's findings anchor whoever reads them, so the design judgment happens first and alone. Adapted from Impeccable's critique command (github.com/pbakaus/impeccable, Apache 2.0).

## 1. Pick the target

Resolve what Joe named to a URL and the source files that build it ("the homepage" is `/` and `src/pages/index.astro`; "the blog cards" is `/blog/` plus the card component). Narrow beats broad: one section reviewed closely is worth more than a whole site at a glance. For several pages, run this once per page.

Review production (`https://joekarlsson.com/...`) when the page is live and unchanged. To review unshipped work, build and preview from your worktree on its own port (other sessions own 4321):

```bash
npm run build && npx astro preview --port 4400   # in the background; stop it before you report
```

## 2. Screenshot it

```bash
node scripts/design-shots.mjs "<url>" "<scratchpad>/design-review/<page>"
```

That writes `desktop.png`, `desktop-full.png`, `phone.png` and `phone-full.png` with reduced motion on. Look at them yourself before going on; a blank or wrong page means fix the URL and retake, not review.

## 3. Run all four reviewers at once

Spawn all four agents in one message so they run in parallel. Give each the URL, the source file paths and anything Joe said he wants looked at. Don't pass any of them your own opinion of the page.

- `design-critic`: also pass the four screenshot paths.
- `design-evidence`: also pass a scratchpad directory to run the detector in.
- `motion-reviewer` (`~/.claude/agents/motion-reviewer.md`, the rules in `~/.claude/knowledge/web-motion.md`): also pass a scratchpad directory, and tell it to measure only this page at 1280 and 390 wide, with motion on, reduced motion and the saved pause, in Chromium and WebKit. The screenshots are stills, so motion bugs never show up in the other reviews.
- `typography-reviewer` (`.claude/agents/typography-reviewer.md`, the rules in `docs/typography-sources.md`): also pass a scratchpad directory and the viewports to measure. It measures line length, leading, heading spacing, tracking, edges and optical alignment, captions, rags and punctuation in Firefox (Joe's browser) and confirms in Chromium and WebKit. For a whole-site type audit, run it alone with "whole site" and it picks one page of each template.

If agents can't be spawned, do the design review yourself first, write it down, and only then run the detector, the motion checks and the typography measurements; start the report with `Single-context review (<reason>)` so Joe knows.

## 4. Merge them

Don't paste the four reports one after the other. Weave them:

- Where the detector and the reviewer agree, that's the strongest finding; say both caught it.
- Where the detector found something the reviewer missed, add it to the priority list at its own severity.
- Typography findings go into the same list at their own severity: a misaligned edge, a broken measure or a fake italic or bold is P1; tracking, scale and punctuation are P2-P3. Where the critic and the typography reviewer both flag an edge or spacing, say both caught it.
- Motion findings go into the same priority list. A reduced-motion or paused-state bug (something still moving, or stuck invisible) is P1; timing and easing fixes are P2-P3. Leave its WebKit fallback notes out unless a fallback is broken.
- Drop the detector's deliberate items and false positives from the findings. Mention their count in one line, and add any new known items the evidence agent reports to its list in `.claude/agents/design-evidence.md`.
- Check every finding against `DECISIONS.md` and the older decisions log in `docs/redesign/PLAN.md` before it reaches Joe. A choice he already made isn't a finding unless something about it is broken.

## 5. Report

In chat, numbered continuously so Joe can answer by number:

1. **Verdict**: the specificity verdict and the heuristic total and band, two or three lines.
2. **Fix first**: the merged priority issues, P0 to P3, each with the fix and which reviewer found it (critic, detector, motion or type).
3. **Keep**: what's working and must survive the fixes.
4. **Personas**: the red flags, one line per persona.
5. **Smaller things**: minor observations and real detector items that didn't make the priority list.
6. **Heuristics table**.

Open the screenshots on Joe's screen (`open <path>`) when a finding is about something visible. End with one question: which numbers to fix. Then stop any preview server you started and delete the scratchpad screenshots once Joe has answered.
