import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Phones show the masthead's still, not its clip. Without mastheadImage that still is the feed
// card, so four posts opened on a tilted, taped print there (DECISIONS.md 2026-11-15: no tilt
// or tape), and on desktop the picture jumped when the clip started
const DIR = 'src/content/blog';
const withArchivalClip = readdirSync(DIR)
	.filter((file) => file.endsWith('.md'))
	.map((file) => ({ file, source: readFileSync(join(DIR, file), 'utf8') }))
	.filter(({ source }) => /^heroVideo: .*\/archival-/m.test(source));

describe('masthead stills', () => {
	it('finds the posts with an archival clip', () => {
		expect(withArchivalClip.length).toBeGreaterThan(0);
	});

	it("every archival clip has its own first frame as the masthead's still", () => {
		const missing = withArchivalClip
			.filter(({ source }) => !/^mastheadImage: /m.test(source))
			.map(({ file }) => file);
		expect(missing).toEqual([]);
	});
});
