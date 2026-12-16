---
name: blog-to-newsletter
description: Turn one of Joe's joekarlsson.com blog posts into a Works on My Machine newsletter issue written for subscribers, with email-safe images (JPEG, GIF flipbooks for clips, rasterized diagrams), the listmonk draft in ~/claude-skills/drafts/newsletter and the site page in src/content/newsletter. Use when Joe shares a post URL or slug and asks to turn it into a newsletter, adapt it for the newsletter, send it to subscribers, or make a newsletter version/recap of it.
---

# Blog post to newsletter issue

The issue is a letter to people who subscribed, not a copy of the post and not an ad for it. Readers get the story and what Joe learned in the email itself. The post keeps the reference material (settings, code, parts lists), and the email links to it.

This skill covers adapting the post. Sending (push to listmonk, test email, schedule, publish, stats) belongs to the `newsletter` skill in Joe's homelab repo: `~/claude/.claude/skills/newsletter/SKILL.md`. Read that file before you start. Its hard rules (send days, no `{{ .Subscriber.Name }}`, email images in `public/email/`, nothing goes to subscribers without Joe's approval) and its review gate apply here too.

## 1. Read the post and pick the shape

Read `src/content/blog/<slug>.md` in full, and look at every image, clip and diagram it uses.

- **Default: a full letter.** Joe, 2026-11-09, on the recording setup issue: "I don't want it to be a preview... I'd like to adapt it for a newsletter type audience." He has no affiliate links, so nothing is gained by holding information back. This is also what personal newsletter writers recommend (Simon Willison sends everything in full).
- **Preview only for list posts**, like the gift guide: a flipbook of the picks, one line each, and a button to the full list (`what-to-buy-a-homelabber-2026`). If you're unsure which shape fits, ask.
- Not every post deserves an issue. If a post is a thin update or pure reference material, say so before you write anything.

## 2. Write it for the inbox

**Length: about 800-1,000 words.** Joe called 1,640 words "kind of long" (2026-11-09). The OKF issue was about 800. The research on length is thin. Buttondown found no clear link between word count and clicks. Nielsen Norman found people read only about 19% of a newsletter and scan headings and first lines. So shorter and easier to scan wins.

**Keep:**

- The story and what Joe learned (for the recording setup: why it rolls, lighting wrong twice and the fix, one cable, "I'm recording").
- Opinions and advice ("light your face first").
- Pictures all the way down, not just at the top: no more than about 250 words (one phone screen) between pictures, including in the closing section. Pull from everything the post has (photos, film frames, memes, charts, diagrams, the post's animations as stills) and place each one where its section talks about it. Short `###` subheads help a long section scan, but they don't replace a picture. Joe called the script-vs-screen issue a "wall of text" twice (2026-11-24): first the build section at the end, then the stretch between the first chart and the next one. The fix both times was a diagram the post already had.
- Joe's readers are software engineers. When the post is about something Joe built or measured, say in a sentence or two near the top that he built a tool and why (link the repo), and end on how it works at engineer depth, from the project's own docs (data source, algorithm, how it was checked). Name that closing section for what it is ("How I built the script diff"); Joe rejected "Why I counted".

**Cut, and link to the post for:**

- Settings (mic EQ, camera modes).
- Code and YAML. Link to the post's section anchor (`/blog/<slug>/#<heading-slug>`), and check that the anchor exists in the built page.
- Parts and price tables. Keep the total and the advice ("the desk and the dock are what you could skip").
- Exact specs and weights. "It's inside the rating, but it sags" carries the point.
- Side tangents (frame-rate math, an editing LUT).

**Voice:**

- Joe's lines from the post stay his. Rearrange and trim them, but don't rewrite a line that already works. Adapting means choosing and joining his lines, not writing new ones.
- Any line you do have to write passes Joe's friend test (STYLE_GUIDE.md, **Talk like I'm telling a friend**): something he'd say out loud to a subscriber who doesn't live in his house. No spec numbers, no feature tours, no coined summary lines ("the lamp doing it is a cheap projector"), and no IP addresses.
- Open with a hook, not a description. In the first 2-3 lines say what changed or what's at stake, and why a subscriber should care, then put the strongest image (a before/after works best) right under it so it shows on the first phone screen. Then say who it's for and what they can take from it. Backstory comes after. For the recording setup, opening on "My recording setup lives on one standing desk that rolls" read as if readers already cared, and Joe called the hook bad (he says this gets missed every time). The version that shipped: "In August my work videos were webcam selfies in the living room. Now I roll a desk out of the corner, say 'I'm recording,' and the camera, lights and teleprompter come on by themselves. It cost about $2,700, and the lighting took three tries." Below that came the before/after lighting GIF, then "If you record demos, talks or explainers for work, two things are worth copying: ...". Check the top of the 390px preview screenshot for all three before Joe sees it.
- Condensing drifts facts. Merging two sentences can turn "part of why" into "why", or "what I wanted" into "what I got". Have the fact-checker compare the issue against the post line by line.
- The dek (`description`) sits right above the first paragraph, so it must not repeat the opening. Read them together.
- Say once, near the top, what's only in the post ("the full post has a video tour, before-and-after audio..."). End with one or two sentences naming what the post gives the reader ("The full post has all ten questions, each with a prompt..., from <one specific story> to <another>."), then a `<a class="button" ...>` to the post. No section heading and no lines about the email itself ("what I cut from this email"): Joe, 2026-12-09, "That's not how you write a closing call to action hook... I asked for a sentence or two and you gave me a paragraph."
- Never add something Joe only said in chat. For example, "no affiliate links" stayed out until he asked for it.
- No sign-off and no title heading in the body. The email template adds both.

**Hook rules come first.** Before writing the title, dek or opening, read the hook rules Joe already set for social posts: Rule 4 ("Post 1 is the post's own lead") in `~/claude-skills/.claude/commands/social.md`, and the "Openers" section of `~/claude-skills/.claude/social-refs/verdict-history.md`. They apply to the subject, dek and first paragraph as one unit. The hook is a question the reader would ask, naming exactly what's missing, or a statement about what broke or happened, and the issue answers or proves it. It makes the same claim as the piece's main point, never a side section or a stat that sounds more surprising. Open on Joe's frame, then the concrete moment. Name the specific thing (Claude Code, Doom, MCP) in the first ten words. No teases and no "here's what you'll learn". On 2026-11-23 the how-i-use-ai-2026 recap went to Joe as "How I Let AI Agents Run My House", after a quiz of three more weak titles, and he called them all terrible: the house was one section, and the post's meat was where each rule for an agent lives. Joe: "We've solved this problem so many times and yet you still struggle with it." Write one title and dek that pass these rules, and show Joe that, not a menu.

**Title:** the newsletter skill says a recap reuses its blog post's title. That's the default, but give the issue its own title when the blog title doesn't work in an inbox: it's long or SEO-shaped, it has a year that reads wrong on the send date, or it promises something the email can't deliver ("tour" when the video can't play). Joe approved this for the recording setup (2026-11-09): "A tour of my recording setup in 2027..." became "My Whole Recording Setup Is One Desk on Wheels". Keep the subject short, because phones cut it off after the "Works on My Machine:" prefix. "Long" and "SEO-shaped" alone don't justify a new title. A replacement title has to cover the whole post. Never title an issue after one step or section of it, even if the post calls that step the most important one. Joe, 2026-12-09, after "How to get started with homelab security in 2027" became "Set Up Alerts Before Any Homelab Security Tool": "I don't understand why you always choose a title that's way worse than the one that we already had... it's like the first step." When a reviewer proposes a new subject, check it against this rule before you adopt it, and in your prompt ask the positioning reviewer to judge the post's title as is. Then run the newsletter skill's subject-plus-dek check ("Subject plus dek are the issue's hook"): would a subscriber open it from those two lines alone, and for what specific reason?

## 3. Make every picture work in email

Inboxes don't play video or audio. Gmail and Outlook don't show SVG, and Outlook doesn't show WebP. Every picture needs two copies: an email copy in `public/email/<slug>/` (linked as `https://www.joekarlsson.com/email/<slug>/...`), and the site copy, either in `public/images/newsletter/<slug>/` or reused from the post's folder. The issue slug is the email title in kebab case.

| In the post | In the email |
| --- | --- |
| Photo or meme (WebP) | JPEG, 1056px wide (or the original width if smaller): `ffmpeg -i in.webp -vf "scale='min(1056,iw)':-2" -map_metadata -1 -q:v 4 out.jpg` (`-map_metadata -1` drops camera and time metadata; `tests/image-metadata.test.ts` fails on any public image that keeps it) |
| Diagram or collage (SVG) | `node .claude/skills/blog-to-newsletter/scripts/svg-to-email.mjs <desktop.svg> <out.jpg>` (use the desktop SVG, not `.phone.svg`) |
| Video clips that tell a story (before/after, stages, picks) | A flipbook GIF built from their posters: `node .claude/skills/blog-to-newsletter/scripts/flipbook.mjs <out.gif> 2 'poster.webp\|Label\|Note' ...` |
| A video tour or demo | Mention it and link to the post. If it's the heart of the post, add the poster as a JPEG linked to the post |
| Audio | A link to the post |

GIF rules:

- Keep it under 256KB. That's the site's limit before a GIF needs an MP4 sibling, and it's also safe for email.
- Classic Outlook may show only the first frame, so the first frame has to make sense on its own.
- Put the same GIF in `public/images/newsletter/<slug>/` for the site page.

Read every image you make before using it. Alt text is required on all of them.

## 4. Write the two files

**Site page:** `src/content/newsletter/<slug>.md`. Copy the frontmatter from `what-to-buy-a-homelabber-2026.md`:

- `recapOf: '<blog slug>'`. It keeps the issue off the blog list, homepage and RSS, and sets its canonical URL to the post. Google treats the canonical as a strong signal, so overlapping content doesn't hurt the post.
- `date`: the send day.
- `cardPhoto` / `cardPhotoAlt`: a photo whose subject survives a tall crop. Run `npm run newsletter:cards -- <slug>` and Read the `card-<hash>.webp` it writes. For the recording setup, the front desk photo cropped down to a painting on the mat. The wide nook shot showed the rig.
- `cardPhotoAlt` is written into `heroAlt` after "with", so start it with "Joe's ...", not "My ...".
- A title over 45 characters needs a short `seoTitle` (a site test caps tab titles), like the OKF issue.
- Images use site paths (`/images/...`). Diagrams can stay as the post's SVG.

**Email draft:** `~/claude-skills/drafts/newsletter/<send date>-<slug>.md`. Use the same body, with each image swapped for its `https://www.joekarlsson.com/email/<slug>/...` copy. Front matter is `subject` ("Works on My Machine: <Title>"), `description` (the dek), `send_at`, and `recap_of`. Before you pick a send date, check the drafts folder for issues already scheduled. Sends go Tuesday to Friday at 9:00, one issue per day. Joe's issues have gone out on Thursdays, a week apart.

Work in a worktree (other sessions share the checkout), commit with explicit paths, and don't push until Joe approves. Anything on main goes live the next time any session deploys, because issue pages have no future-date filter.

## 5. Review, then show Joe

1. Run the newsletter skill's step 3 gate on the email draft: the voice/humanizer, fact-checker, E-E-A-T and positioning reviewers, in parallel. Point the fact-checker at the blog post as the source for first-hand claims. Tell it not to curl `/email/` URLs before deploy, because Cloudflare caches the 404 for hours.
2. Run `vale` with the main checkout's `.vale.ini`. In a worktree, run it from the main checkout, where `.vale/styles` exists.
3. Count the words: `awk 'n>=2{print} /^---$/{n++}' <file> | sed -E 's/!\[[^]]*\]\([^)]*\)//g' | wc -w`. Then check for walls of text, and add a picture wherever this prints anything: `awk 'n>=2{print} /^---$/{n++}' <file> | awk '/^!\[/{if(w>250)print w" words in a row before body line "NR; w=0; next} {w+=NF} END{if(w>250)print w" words after the last picture"}'`.
4. Run `npx astro build` and check that the issue page has its images, the button, and any section anchors you linked. Then `npx astro preview` and launch the `design-reviewer` agent on the issue page's preview URL, asking it to focus on the first phone screen (hook plus an image above the fold) and the end of the issue (peak-end: the last thing a subscriber sees). Fix High and Medium findings.
5. Open the email draft in VS Code (`code <draft>`). Give Joe a numbered summary: the shape, the word count, what was cut and linked, the send date, the reviewers' verdicts, and any questions.

After Joe approves, follow the newsletter skill's steps 3b-6: deploy so the `/email/` images are live, push, preview, test send, schedule, publish.
