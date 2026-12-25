import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// CI's browser jobs run in Playwright's image (ci.yml) so they skip ~170 apt packages a run.
// Dependabot bumps Playwright in package.json but never a workflow's container image, and a
// mismatched image makes every run download the browsers again
describe('CI Playwright image', () => {
	it('takes its version from package.json, never a hand-written one', () => {
		const images = [
			...readFileSync('.github/workflows/ci.yml', 'utf8').matchAll(
				/mcr\.microsoft\.com\/playwright(.*)/g,
			),
		].map((m) => m[1]);
		expect(images.length).toBeGreaterThan(0);
		for (const image of images)
			expect(image).toBe(':v${{ needs.playwright-version.outputs.version }}-resolute');
	});
});
