import { expect, test } from '@playwright/test';

// A post's diagrams after its first ship as a sized <img> and are swapped for their SVG as
// they near the screen (rehype-inline-diagrams.mjs, src/scripts/lazy-diagrams.ts). The swap
// must not move the page, and the SVG must boil, build in and answer hovers like the first.
const POSTS = [
	'/blog/best-picture-languages/',
	'/blog/script-vs-screen/',
	'/blog/bechdel-test-movie-scripts/',
	// A homelab post whose later diagram has handwritten callouts that write on
	'/blog/adding-custom-domain-names-on-your-internal-network-using-nginx-proxy-manager-and-pi-hole/',
	// A project page's How it's made diagram (work/[slug].astro) takes the same lazy path
	'/work/babel-strip/',
];

for (const width of [1280, 390]) {
	for (const post of POSTS) {
		test(`${post} at ${width}: each later diagram swaps in without a shift and starts its motion`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 900 });
			await page.addInitScript(() => {
				(window as unknown as { shift: number }).shift = 0;
				new PerformanceObserver((list) => {
					for (const entry of list.getEntries() as unknown as { value: number }[])
						(window as unknown as { shift: number }).shift += entry.value;
				}).observe({ type: 'layout-shift', buffered: true });
			});
			await page.goto(post);
			const lazy = page.locator('.prose .diagram > div > img').filter({ visible: true });
			const count = await lazy.count();
			expect(count, 'later diagrams on the page').toBeGreaterThan(0);
			const shiftBefore = await page.evaluate(() => (window as unknown as { shift: number }).shift);
			const figures = page
				.locator('.prose figure.diagram:has(> div > img)')
				.filter({ visible: true });
			const sources = await figures.evaluateAll((all) =>
				all.map((figure) => [
					figure.getAttribute('data-diagram-src')!,
					figure.getBoundingClientRect().height,
				]),
			);
			for (const [src, heightBefore] of sources) {
				const figure = page.locator(`.prose figure.diagram[data-diagram-src="${src}"]`).first();
				await figure.scrollIntoViewIfNeeded();
				const svg = figure.locator(':scope > div > svg').filter({ visible: true });
				await expect(svg, `${src} inlined`).toHaveCount(1);
				const heightAfter = await figure.evaluate((f) => f.getBoundingClientRect().height);
				expect(Math.abs(heightAfter - (heightBefore as number)), `${src} height`).toBeLessThan(1);
				// Played from its first frame once it sat in view (pause-offscreen-scribbles.ts)
				await expect
					.poll(() => svg.evaluate((s: SVGSVGElement) => !s.animationsPaused()), {
						message: `${src} motion`,
					})
					.toBe(true);
			}
			const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift);
			expect(shift - shiftBefore).toBeLessThan(0.01);
		});
	}
}

test('a later diagram opens in the lightbox once inlined', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto(POSTS[0]);
	const figure = page.locator('figure.diagram[data-diagram-src$="diagram-how-i-counted.svg"]');
	await figure.scrollIntoViewIfNeeded();
	await expect(figure.locator('.diagram-wide > svg')).toHaveCount(1);
	await figure.click({ position: { x: 12, y: 12 } });
	await expect(page.locator('dialog[open] svg').first()).toBeVisible();
});

test('the phone copy of a lazy chart brings its desktop records, so hovers work', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(POSTS[0]);
	const figure = page.locator('figure.diagram[data-diagram-src$="chart-decades.svg"]');
	await expect(figure.locator('.diagram-wide > img')).toHaveCount(1);
	await figure.scrollIntoViewIfNeeded();
	await expect(figure.locator('.diagram-wide > svg g[data-tips]')).not.toHaveCount(0);
});
