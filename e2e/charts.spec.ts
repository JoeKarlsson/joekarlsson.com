import { expect, test } from '@playwright/test';

// Shared chart behaviour from the dataviz review (2026-12-03): phone figures keep their text
// readable on the narrowest phones, and hover cards work from the keyboard.
const POST = '/blog/bechdel-test-movie-scripts/';

test('phone charts render no text under 12px on a 320px screen', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto(POST);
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
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a chart with hover cards opens them from the keyboard', async ({ page }) => {
	await page.goto(POST);
	const chart = page.locator('.prose .diagram-wide svg[tabindex="0"]').first();
	await chart.scrollIntoViewIfNeeded();
	await chart.focus();
	// focus() alone isn't :focus-visible in every browser; a key press is
	await page.keyboard.press('ArrowRight');
	const card = page.locator('.chart-tip');
	await expect(card).toBeVisible();
	const first = await card.textContent();
	await page.keyboard.press('ArrowRight');
	await expect(card).not.toHaveText(first ?? '');
	await expect(page.locator('[aria-live="polite"]').last()).toHaveText(/\(\d{4}\)/);
	await page.keyboard.press('Escape');
	await expect(card).toBeHidden();
});
