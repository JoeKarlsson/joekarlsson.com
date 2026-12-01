import { expect, test, type Locator } from '@playwright/test';

// The hover card hides on scroll (chart-tips.ts), and the scroll event from bringing a chart
// into view arrives a frame later. On the dev server a hover sent right away landed first, so
// the card showed and was hidden 20 ms later. Two frames on, that scroll event has fired.
async function scrollIntoViewAndSettle(figure: Locator) {
	await figure.scrollIntoViewIfNeeded();
	await figure.evaluate(
		() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
	);
}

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
	await scrollIntoViewAndSettle(figure);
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

// Asserts the forced layout ImageLightbox causes, not frame time: frame time also counts whatever
// else the machine is doing (parallel tests), which made the first version of this test flaky.
test('the lightbox adds its zoom buttons without forcing layout per picture', async ({ page }) => {
	await page.addInitScript(() => {
		(window as unknown as { lightboxForced: number }).lightboxForced = 0;
		new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as unknown as {
				scripts?: { sourceURL?: string; invoker?: string; forcedStyleAndLayoutDuration?: number }[];
			}[]) {
				for (const s of entry.scripts ?? [])
					if (`${s.sourceURL ?? ''} ${s.invoker ?? ''}`.includes('ImageLightbox'))
						(window as unknown as { lightboxForced: number }).lightboxForced +=
							s.forcedStyleAndLayoutDuration ?? 0;
			}
		}).observe({ type: 'long-animation-frame', buffered: true });
	});
	// A slow phone's CPU, so a per-picture forced layout shows up as it did in Lighthouse
	const cdp = await page.context().newCDPSession(page);
	await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
	await page.goto(POST, { waitUntil: 'load' });
	await page.waitForTimeout(1000);
	const forced = await page.evaluate(
		() => (window as unknown as { lightboxForced: number }).lightboxForced,
	);
	// 659 ms before the two-pass fix
	expect(forced).toBeLessThan(150);
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('the phone layout, which carries no records, shows the desktop copy’s card', async ({
		page,
	}) => {
		await page.goto(POST);
		const figure = page.locator('figure.diagram[data-diagram-src$="chart-decades.svg"]').first();
		await scrollIntoViewAndSettle(figure);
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
		await scrollIntoViewAndSettle(figure);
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
	await scrollIntoViewAndSettle(figure);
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

// The script chart's hover rows: the sixth is Schindler's List, on desktop and in the phone copy
for (const [width, rows] of [
	[1280, 'g[data-tips] rect'],
	[390, '.diagram-phone g[data-tips-from] rect'],
] as const) {
	test.describe(`the script chart at ${width} wide`, () => {
		test.use({ viewport: { width, height: 900 } });

		test('names the film and both shares on hover', async ({ page }) => {
			await page.goto(POST);
			const figure = page.locator('figure.diagram[data-diagram-src$="chart-scripts.svg"]').first();
			await scrollIntoViewAndSettle(figure);
			const box = await figure.locator(rows).nth(5).boundingBox();
			if (!box) throw new Error('the script chart has no film rows');
			await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			const card = page.locator('.chart-tip');
			await expect(card).toBeVisible();
			await expect(card).toContainText(
				/Schindler's List[\s\S]*1993[\s\S]*script marks 0%[\s\S]*6\.5% heard/i,
			);
		});
	});
}

// Every chart whose phone copy reads its records from the desktop copy (scripts/diagrams/phone-tips.mjs)
// (by file: a later diagram is an <img> until it nears the screen, lazy-diagrams.ts)
for (const [page, chart] of [
	['/blog/bechdel-test-movie-scripts/', 'chart-fans-vs-critics.svg'],
	['/blog/script-vs-screen/', 'chart-rating.svg'],
	['/newsletter/bad-movies-threw-out-their-scripts/', 'chart-rating.svg'],
]) {
	test.describe(`phone charts on ${page}`, () => {
		test.use({ viewport: { width: 390, height: 844 } });

		test('show their card inline and in the lightbox', async ({ page: tab }) => {
			await tab.goto(page);
			const figure = tab.locator(`figure.diagram[data-diagram-src$="/${chart}"]`).first();
			await scrollIntoViewAndSettle(figure);
			const dot = figure.locator('.diagram-phone g[data-tips-from] circle').nth(5);
			const box = await dot.boundingBox();
			if (!box) throw new Error(`no phone chart dot on ${page}`);
			await tab.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
			const card = tab.locator('.chart-tip');
			await expect(card).toBeVisible();
			const inline = await card.innerText();
			expect(inline.length).toBeGreaterThan(4);
			await tab.mouse.move(2, 2);
			await figure.click({ position: { x: 12, y: 12 } });
			const enlarged = tab
				.locator('dialog[open] svg')
				.filter({ has: tab.locator('g[data-tips-from]') })
				.first();
			await expect(enlarged).toBeVisible();
			await tab.waitForTimeout(800);
			const big = await enlarged.locator('g[data-tips-from] circle').nth(5).boundingBox();
			if (!big) throw new Error(`no enlarged dot on ${page}`);
			await tab.mouse.move(big.x + big.width / 2, big.y + big.height / 2);
			await expect(card).toBeVisible();
			expect(await card.innerText()).toBe(inline);
		});
	});
}

for (const width of [1280, 390]) {
	test(`the how-it-works diagram shows at ${width} wide`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(POST);
		const figure = page.locator('figure.diagram[data-diagram-src$="diagram-how-i-counted.svg"]');
		await scrollIntoViewAndSettle(figure);
		await expect(figure.locator(':scope > div > svg').filter({ visible: true })).toHaveCount(1);
		await page.screenshot({
			path: `test-results/how-i-counted-${width}.png`,
			clip: (await figure.boundingBox())!,
		});
	});
}
