import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// CI's browser jobs run in Playwright's image (ci.yml) so they skip ~170 apt packages a run.
// Dependabot bumps Playwright in package-lock but never a workflow's container image, and a
// mismatched image makes every run download the browsers again
describe('CI Playwright image', () => {
	it('matches the Playwright version package-lock installs', () => {
		const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
		const locked = lock.packages['node_modules/playwright'].version;
		const images = [
			...readFileSync('.github/workflows/ci.yml', 'utf8').matchAll(
				/mcr\.microsoft\.com\/playwright:v([\d.]+)-/g,
			),
		].map((m) => m[1]);
		expect(images.length).toBeGreaterThan(0);
		for (const image of images)
			expect(image, `set ci.yml's container image to playwright:v${locked}-resolute`).toBe(locked);
	});
});
