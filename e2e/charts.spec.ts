import { expect, test } from '@playwright/test';

// Hover cards work from the keyboard (dataviz review, 2026-12-03): each chart with records gets
// one role="slider" tab stop over it, the arrows step through its marks, Escape closes the card.
const POST = '/blog/best-picture-languages/';

test('a chart with hover cards opens them from the keyboard', async ({ page }) => {
	await page.goto(POST);
	const slider = page.locator('.prose .diagram-wide [role="slider"]').first();
	await slider.scrollIntoViewIfNeeded();
	// The SVG itself stays an image, out of the tab order
	await expect(page.locator('.prose svg[tabindex]')).toHaveCount(0);
	await expect(slider).toHaveAttribute('aria-label', /^Points/);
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
