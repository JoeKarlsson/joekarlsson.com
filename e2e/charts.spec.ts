import { expect, test } from '@playwright/test';

// Hover cards work from the keyboard (dataviz review, 2026-12-03): each chart with records gets
// one role="slider" tab stop over it, the arrows step through its marks, Escape closes the card.
const POST = '/blog/best-picture-languages/';

// Phone figures keep their text readable on the narrowest phones (dataviz review, 2026-12-03)
for (const post of ['/blog/bechdel-test-movie-scripts/', '/blog/script-vs-screen/'])
	for (const width of [320, 375])
		test(`phone charts in ${post} render no text under 12px on a ${width}px screen`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto(post);
			const smallest = await page.evaluate(() => {
				let min = Infinity;
				for (const svg of document.querySelectorAll<SVGSVGElement>('.prose .diagram-phone svg')) {
					const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
					for (const text of svg.querySelectorAll('text'))
						min = Math.min(min, parseFloat(getComputedStyle(text).fontSize) * scale);
				}
				return min;
			});
			expect(smallest).toBeGreaterThanOrEqual(11.99);
			expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		});

test('a chart with hover cards opens them from the keyboard', async ({ page }) => {
	await page.goto(POST);
	const slider = page.locator('.prose .diagram-wide [role="slider"]').first();
	await slider.scrollIntoViewIfNeeded();
	// The SVG itself stays an image, out of the tab order
	await expect(page.locator('.prose svg[tabindex]')).toHaveCount(0);
	// Named by its chart (data-slider-name), with no generic prefix
	await expect(slider).toHaveAttribute('aria-label', /^(?!Points)[A-Z]/);
	await slider.focus();
	// focus() alone isn't :focus-visible in every browser; a key press is
	await page.keyboard.press('ArrowRight');
	const card = page.locator('.chart-tip');
	await expect(card).toBeVisible();
	await expect(slider).toHaveAttribute('aria-valuenow', '2');
	const first = await card.textContent();
	await page.keyboard.press('ArrowUp');
	await expect(card).not.toHaveText(first ?? '');
	await expect(slider).toHaveAttribute('aria-valuenow', '3');
	await page.keyboard.press('Escape');
	await expect(card).toBeHidden();
});

// The wall's rows used to step by their middles, so by running time (Tender Mercies first)
test('the wall steps its rows top to bottom, scrolls to each, and rings no row', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 700 });
	await page.goto(POST);
	const slider = page.getByRole('slider', { name: /Every Best Picture nominee/ }).first();
	await slider.focus();
	await page.keyboard.press('Home');
	await expect(slider).toHaveAttribute('aria-valuetext', /^Airport \(1970\)/);
	// The card shows on the finished wall: the cover that wipes down to draw it in is gone
	const wall = page.locator('.prose .diagram-wide svg:has(g[data-slider-name^="Every"])');
	await expect(wall.locator('.anim-live')).toHaveCSS('display', 'none');
	await page.keyboard.press('End');
	const card = page.locator('.chart-tip');
	await expect(card).toBeInViewport();
	await expect(page.locator('.prose svg circle[stroke-width="2.5"]')).toHaveCount(0);
});

test('the enlarged chart in the lightbox has its own slider, and Escape closes the card first', async ({
	page,
}) => {
	await page.goto(POST);
	const figure = page.locator('.prose .diagram:has([role="slider"])').first();
	await figure.scrollIntoViewIfNeeded();
	await figure.getByRole('button', { name: 'Enlarge diagram' }).focus();
	await page.keyboard.press('Enter');
	const dialog = page.locator('#image-lightbox');
	const slider = dialog.locator('.diagram-enlarged [role="slider"]');
	await expect(slider).toHaveCount(1);
	await slider.focus();
	await page.keyboard.press('ArrowRight');
	const card = dialog.locator('.chart-tip');
	await expect(card).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(card).toBeHidden();
	// The lightbox closes with a morph, so `open` stays true for a moment either way: the chart
	// answering its keys again proves the first Escape left the lightbox open
	await page.keyboard.press('ArrowRight');
	await expect(card).toBeVisible();
	await expect(slider).toBeFocused();
	await page.keyboard.press('Escape');
	await page.keyboard.press('Escape');
	await expect(dialog).toHaveJSProperty('open', false);
});
