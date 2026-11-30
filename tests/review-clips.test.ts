import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every clip in a review plays by itself, muted and looping, while it's on screen
// (Joe, 2026-11-30: "I want the audio or the video clips on all the reviews to
// autoplay when they scroll in the view with subtitles"). Browsers only autoplay a
// muted video, so the line clips carry their subtitles burned in and keep their
// controls for the sound. src/scripts/in-view-play.ts does the playing.
const dir = 'src/content/reviews';
const clips = readdirSync(dir)
	.filter((f) => f.endsWith('.md'))
	.flatMap((f) =>
		[...readFileSync(join(dir, f), 'utf8').matchAll(/<video\b[^>]*>/g)].map((m) => ({
			file: f,
			tag: m[0],
		})),
	);

describe('review clips', () => {
	it('finds the clips', () => {
		expect(clips.length).toBeGreaterThan(0);
	});

	it.each(clips)('$file autoplays its clip muted in view', ({ tag }) => {
		for (const attribute of ['controls', 'playsinline', 'muted', 'loop', 'data-autoplay-in-view'])
			expect(tag).toMatch(new RegExp(`\\s${attribute}[\\s=>]`));
	});
});
