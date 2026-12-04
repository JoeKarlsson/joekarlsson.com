import { expect, test } from '@playwright/test';

// The coil over the homepage name must draw itself in, in Chromium and in Safari's WebKit: a
// version of the scribble motion Safari couldn't compute showed it always drawn, never moving.
// The test sets the coil's animation clock itself and reads the stroke at three points of the
// loop. Sampling the running animation over a second failed on a starved CI runner, where
// WebKit didn't advance its animation clock for the whole second (2026-12-02).
test('the coil over the homepage name draws itself in', async ({ page }) => {
	await page.goto('/');
	const coil = page.locator('h1 svg.redraw').last().locator('path').first();
	const offsets = await coil.evaluate((path) => {
		const [animation] = path.getAnimations();
		if (!animation) return [];
		animation.pause();
		const { delay = 0, duration } = animation.effect!.getComputedTiming();
		// Just started, part drawn, and held fully drawn (drawn by 35% of the loop)
		return [0.02, 0.15, 0.6].map((share) => {
			animation.currentTime = delay + Number(duration) * share;
			return parseFloat(getComputedStyle(path).strokeDashoffset);
		});
	});
	expect(offsets, 'the coil has no running animation').toHaveLength(3);
	const [start, middle, drawn] = offsets;
	expect(start, `the stroke never moves: ${offsets.join(', ')}`).toBeGreaterThan(middle);
	expect(middle).toBeGreaterThan(drawn);
	expect(drawn).toBeCloseTo(0, 2);
});
