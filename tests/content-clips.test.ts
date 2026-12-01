import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every clip in a post, issue, talk or review plays by itself, muted and looping, while it's on screen
// (Joe, 2026-11-30: "I want the audio or the video clips on all the reviews to
// autoplay when they scroll in the view with subtitles"). Browsers only autoplay a
// muted video, so the line clips carry their subtitles burned in and keep their
// controls for the sound. src/scripts/in-view-play.ts does the playing.
// Blog posts and newsletter issues follow the same rules (Joe, 2026-11-30: "there's like a
// bunch of discrepancies now with like how my review pages on my blog posts work"). This
// once read only src/content/reviews, so the blog's clips were written without them.
const SECTIONS = ['blog', 'newsletter', 'reviews', 'talks'];
const clips = SECTIONS.flatMap((section) => {
	const dir = join('src/content', section);
	return readdirSync(dir, { recursive: true, encoding: 'utf8' })
		.filter((f) => /\.mdx?$/.test(f))
		.flatMap((f) =>
			[...readFileSync(join(dir, f), 'utf8').matchAll(/<video\b[^>]*>/g)].map((m) => ({
				file: `${section}/${f}`,
				tag: m[0],
			})),
		);
});

describe('content clips', () => {
	it('finds the clips', () => {
		expect(clips.length).toBeGreaterThan(0);
	});

	it.each(clips)('$file autoplays its clip muted in view', ({ tag }) => {
		for (const attribute of ['controls', 'playsinline', 'muted', 'loop', 'data-autoplay-in-view'])
			expect(tag).toMatch(new RegExp(`\\s${attribute}[\\s=>]`));
		expect(tag).toContain('preload="none"');
	});
});
