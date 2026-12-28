---
paths:
  - 'src/content/blog/**'
  - 'scripts/work-thumbnail-plan.json'
  - 'scripts/generate-work-thumbnails.mjs'
  - 'media-sources/work-thumbnails/**'
---

# Metaphor photo thumbnails

A post's thumbnail (its `heroImage`, also its og:image) is drawn in the site's pink-and-black look by `scripts/generate-work-thumbnails.mjs`. For `/import-cdata-posts` (step 7) it's a public-domain photo that works as a metaphor for the post: follow every section below. For `/blog-new`, the header is a looping video and the card is a frame of that clip: Phase 7 covers choosing and cutting it, and this file covers only the look, mark and alt text. The script and plan file say "work" because employer posts came first; they draw any post.

## 1. Pick the metaphor

Read the post and name its one idea in plain words, then find a physical, pre-digital thing that does the same job. Existing picks: a switchboard for MCP routing, a Morse key for a chat protocol, a toll gate for an AI gateway. Check `scripts/work-thumbnail-plan.json` so you don't reuse an object. Write down 3-4 candidate objects or scenes before searching. Literal tech (servers, screens, logos, robots, stock "AI brain" art) is out.

## 2. Search the public-domain libraries

Search past Commons too: the feed was getting stuck in one source. The credit can be the item's page in any library in `docs/public-domain-sources.md` (`tests/work-thumbnails.test.ts` holds the host list; add a library to both). Only **Public domain**, **CC0**, "no known restrictions" or US federal works qualify (no CC BY, no CC BY-SA). Commons has a search script that checks licenses for you:

```bash
node scripts/commons-search.mjs telephone switchboard operator   # one candidate per search; --min-width 1200 by default
```

It keeps hits whose search metadata says public domain or CC0, then reads each file page and drops any without a public-domain or CC0 license template, since the search metadata alone can be wrong. Each line is the template, the size and the Commons page, with a download URL under it.

Old photos (archives, museums, Library of Congress, NASA, US government) are usually public domain and take the pink filter well. Search a candidate in two or three libraries (the Library of Congress, museum open-access APIs, Europeana's national archives) before settling, and check the license on the item's own page. Prefer one strong subject with clear contrast: busy scenes turn to mud at 300px.

Download the best 3-4 into the scratchpad from their download URLs, Read them, and pick one.

## 3. Pick the look

Neighbors in the feed take different looks. See what sits next to the new post:

```bash
node -e "
const fs=require('fs'),plan=require('./scripts/work-thumbnail-plan.json');
const rows=fs.readdirSync('src/content/blog').filter(f=>f.endsWith('.md')).map(f=>{const t=fs.readFileSync('src/content/blog/'+f,'utf8');return [t.match(/^date:\s*['\"]?([^'\"\n]+)/m)?.[1]??'',f.slice(0,-3)]}).sort().reverse();
for(const [d,s] of rows.slice(0,8)) console.log(d.slice(0,10),(plan[s]?.look??'-').padEnd(6),s)"
```

Pick `flat` or `taped` so it differs from the nearest neighbor that has one, and a `mark` (scribble name and color) that differs from the neighbors' marks.

## 4. Draw it

Add an entry to `scripts/work-thumbnail-plan.json` (fields are documented at the top of `scripts/generate-work-thumbnails.mjs`; copy a neighbor's entry):

```json
"<slug>": {
	"picture": {
		"photo": "https://commons.wikimedia.org/wiki/Special:FilePath/<File_name.jpg>?width=1600",
		"credit": "https://commons.wikimedia.org/wiki/File:<File_name.jpg>"
	},
	"look": "taped",
	"alt": "What the photo shows, plainly",
	"focus": 0.5,
	"mark": { "name": "asterisk", "at": [87, 3, 10, 17], "color": "chalk" },
	"motion": "boil"
}
```

```bash
npm run thumbnails:work -- <slug>
```

The script downloads the photo into `media-sources/work-thumbnails/`, writes `thumb-<hash>.webp`, and sets `heroImage` and `heroAlt`. Read the card (for a clip, a frame from its start, middle and end) and rewrite `alt` to say what it shows, not what you searched for: 19 posts once described the picture first planned, a carpenter as a film editor. If the subject is cut off, change `focus` (0 top, 1 bottom) and redraw. If it reads as mud, pick another photo. Delete any old `hero.webp` the post no longer references.

Every card boils (`"motion": "boil"`): the photo holds still while the mark and tape boil on the site's 0.5s loop, an animated WebP of about 35-120 KB. A post whose point is a short clip of its own (a reaction GIF, a demo) can play it instead: `"picture": { "video": "...", "at": 2.8, "until": 4.3 }, "motion": "clip"`, at most about 2 seconds since a clip is ~200 KB. Use a chalk mark on bright photos; pink marks vanish into the pink. The build gives every animated card a still for reduced motion and the pause button, and post pages show that still inside the live boiling-paper frame.

Show Joe the card, the metaphor in one line ("a toll gate: every request pays at one gate"), and the item's page in its library.
