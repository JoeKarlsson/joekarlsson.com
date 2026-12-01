import { expect, test } from '@playwright/test';

// The Babel Strip post: the wall of 351 strips, the site's biggest hover chart. Its hover card
// and scrubbing lens once moved with left/top, which Chrome counted as layout shift (0.23 in a
// hover sweep); they move with transform now. ImageLightbox once read every picture's width
// right after writing to the page (a 659 ms forced layout on this post).
const POST = '/blog/best-picture-languages/';

test.use({ viewport: { width: 1280, height: 900 } });

test('sweeping the pointer over the wall moves the card and lens without layout shift', async ({
	page,
}) => {
	await page.goto(POST);
	await page.evaluate(() => {
		(window as unknown as { cardShift: number }).cardShift = 0;
		new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as unknown as {
				value: number;
				sources?: { node?: Node }[];
			}[]) {
				const fromCard = (entry.sources ?? []).some((s) => {
					const node = s.node as Element | undefined;
					return node?.closest?.('.chart-tip, .chart-lens');
				});
				if (fromCard) (window as unknown as { cardShift: number }).cardShift += entry.value;
			}
		}).observe({ type: 'layout-shift', buffered: false });
	});
	const figure = page
		.locator('figure.diagram[data-diagram-src$="chart-wall.svg"]')
		.filter({ visible: true })
		.first();
	await figure.scrollIntoViewIfNeeded();
	const wall = figure.locator('svg').first();
	await expect(wall).toBeVisible();
	await page.waitForTimeout(500);
	const box = await wall.boundingBox();
	if (!box) throw new Error('the wall chart is not on the page');
	for (let i = 0; i < 40; i++) {
		await page.mouse.move(
			box.x + box.width * (0.2 + 0.015 * i),
			box.y + box.height * (0.15 + 0.018 * i),
		);
		await page.waitForTimeout(20);
	}
	await expect(page.locator('.chart-tip')).toBeVisible();
	await expect(page.locator('.chart-lens')).toBeVisible();
	const shift = await page.evaluate(() => (window as unknown as { cardShift: number }).cardShift);
	expect(shift).toBeLessThan(0.01);
});

test('the lightbox adds its zoom buttons without a long frame during load', async ({ page }) => {
	await page.addInitScript(() => {
		(window as unknown as { lightboxFrames: number[] }).lightboxFrames = [];
		new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as unknown as {
				duration: number;
				scripts?: { sourceURL?: string; invoker?: string }[];
			}[]) {
				const fromLightbox = (entry.scripts ?? []).some((s) =>
					`${s.sourceURL ?? ''} ${s.invoker ?? ''}`.includes('ImageLightbox'),
				);
				if (fromLightbox && entry.duration > 50)
					(window as unknown as { lightboxFrames: number[] }).lightboxFrames.push(entry.duration);
			}
		}).observe({ type: 'long-animation-frame', buffered: true });
	});
	await page.goto(POST, { waitUntil: 'load' });
	await page.waitForTimeout(1000);
	const frames = await page.evaluate(
		() => (window as unknown as { lightboxFrames: number[] }).lightboxFrames,
	);
	expect(frames).toEqual([]);
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('the phone layout, which carries no records, shows the desktop copy’s card', async ({
		page,
	}) => {
		await page.goto(POST);
		const figure = page.locator('figure.diagram[data-diagram-src$="chart-decades.svg"]').first();
		await figure.scrollIntoViewIfNeeded();
		const dot = figure.locator('.diagram-phone g[data-tips-from] circle').nth(40);
		const box = await dot.boundingBox();
		if (!box) throw new Error('the phone dot plot is not on the page');
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await expect(page.locator('.chart-tip')).toBeVisible();
		await expect(page.locator('.chart-tip')).toContainText('not in English');
	});

	test('an enlarged phone chart reads its records through the figure it came from', async ({
		page,
	}) => {
		await page.goto(POST);
		const figure = page.locator('figure.diagram[data-diagram-src$="chart-list.svg"]').first();
		await figure.scrollIntoViewIfNeeded();
		await figure.click({ position: { x: 12, y: 12 } });
		const enlarged = page
			.locator('dialog[open] svg')
			.filter({ has: page.locator('g[data-tips-from]') })
			.first();
		await expect(enlarged).toBeVisible();
		await page.waitForTimeout(800);
		const bar = enlarged.locator('g[data-tips-from] rect').nth(53);
		const box = await bar.boundingBox();
		if (!box) throw new Error('the enlarged phone chart has no ceremony columns');
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await expect(page.locator('.chart-tip')).toBeVisible();
		await expect(page.locator('.chart-tip')).toContainText('2024 Oscars');
	});
});

test('a chart enlarged in the lightbox still answers on hover', async ({ page }) => {
	await page.goto(POST);
	const figure = page
		.locator('figure.diagram[data-diagram-src$="chart-list.svg"]')
		.filter({ visible: true })
		.first();
	await figure.scrollIntoViewIfNeeded();
	// A click on the figure away from the marks opens the lightbox (ImageLightbox.astro)
	await figure.click({ position: { x: 12, y: 12 } });
	const enlarged = page.locator('dialog[open] svg').first();
	await expect(enlarged).toBeVisible();
	// The copy zooms into place; measure it once it has settled
	await page.waitForTimeout(800);
	const bar = enlarged.locator('g[data-tips] rect').nth(53);
	const box = await bar.boundingBox();
	if (!box) throw new Error('the enlarged chart has no ceremony columns');
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await expect(page.locator('.chart-tip')).toBeVisible();
	await expect(page.locator('.chart-tip')).toContainText('2024 Oscars');
});
