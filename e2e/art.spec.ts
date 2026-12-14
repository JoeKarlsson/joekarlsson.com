import { test, expect } from '@playwright/test';

// /art (DECISIONS.md 2026-12-13): the art shows in its own colors, the work comes before the
// words, and a piece page opens on Joe's statement, then the piece.
const PIECE = '/art/crop-art/beware-of-riot-dog/';

test.describe('art pages', () => {
	for (const path of ['/art/', '/art/crop-art/', PIECE]) {
		test(`${path} shows every picture in its own colors, never pink`, async ({ page }) => {
			await page.goto(path);
			// The art, its references and making-of shots; the author photo in the article's
			// ending is the site's, and stays pink
			const art = page.locator('main img[src^="/images/art/"]');
			expect(await art.count()).toBeGreaterThan(0);
			await expect(page.locator('main img[src^="/images/art/"][data-halftone]')).toHaveCount(0);
		});
	}

	test('/art lists every piece and filters to a category page', async ({ page }) => {
		await page.goto('/art/');
		const tiles = page.locator('main li a[href^="/art/crop-art/"]');
		expect(await tiles.count()).toBeGreaterThanOrEqual(6);
		await page
			.getByRole('navigation', { name: 'Art categories' })
			.getByRole('link', { name: /Crop art/ })
			.click();
		await expect(page).toHaveURL(/\/art\/crop-art\/$/);
		await expect(page.locator('[aria-current="page"]', { hasText: 'Crop art' })).toBeVisible();
	});

	test('a category page puts the pieces above its short history', async ({ page }) => {
		await page.goto('/art/crop-art/');
		const firstTile = await page.locator('main li').first().boundingBox();
		const history = await page
			.getByText('Crop art started at the Minnesota State Fair')
			.boundingBox();
		expect(firstTile!.y).toBeLessThan(history!.y);
	});

	test('a piece page opens on the piece, then the statement, in the shared article frame', async ({
		page,
	}) => {
		await page.goto(PIECE);
		const statement = await page.locator('#statement + .prose p').first().boundingBox();
		const piece = await page.locator('article .prose figure img').first().boundingBox();
		expect(piece!.y).toBeLessThan(statement!.y);
		await expect(page.locator('article .masthead-title')).toHaveText(/Beware of Riot Dog/);
		await expect(page.getByRole('heading', { name: 'References' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Making it' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'On show' })).toBeVisible();
		await expect(page.getByRole('heading', { name: 'More crop art' })).toBeVisible();
	});
});
