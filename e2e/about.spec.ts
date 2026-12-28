import { test, expect } from '@playwright/test';

test.describe('About Page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/about');
	});

	test('page loads with profile content', async ({ page }) => {
		await expect(page.locator('h1').first()).toBeVisible();
		const textContent = await page.locator('main').textContent();
		expect(textContent?.trim().length).toBeGreaterThan(100);
	});

	test('career shows every job without a click', async ({ page }) => {
		const jobs = page.locator('main h2#career ~ div h3');
		await expect(jobs.filter({ hasText: 'CloudQuery' })).toBeVisible();
		await expect(page.getByText('visitors a week in under 3 months')).toBeVisible();
	});

	test('the builds link to their project pages', async ({ page }) => {
		await expect(page.locator('main a[href="/work/connect-ai-doom/"]')).toContainText('MCP × DOOM');
		await expect(page.locator('main a[href="/work/iot-kitty-litter-box/"]').first()).toBeVisible();
		await expect(page.locator('main a[href="/work/punc/"]').first()).toBeVisible();
	});

	test('videos load the YouTube player only when clicked', async ({ page }) => {
		// Click-to-load (YouTubeFacade): no player until asked, which keeps the page under its weight budget
		await expect(page.locator('iframe[src*="youtube"]')).toHaveCount(0);
		const play = page.getByRole('button', { name: /^Play The Art of Computer Science/ });
		await expect(play).toBeVisible();

		await play.click();
		await expect(page.locator('iframe[src*="youtube-nocookie.com/embed/GiNa2jen-lg"]')).toHaveCount(
			1,
		);
		await expect(play).toHaveCount(0);
	});

	test('every external link opens in a new tab with noopener', async ({ page }) => {
		const externalLinks = page.locator('main a[href^="http"]:not([href*="joekarlsson.com"])');
		expect(await externalLinks.count()).toBeGreaterThan(0);

		for (const link of await externalLinks.all()) {
			await expect(link).toHaveAttribute('target', '_blank');
			await expect(link).toHaveAttribute('rel', /noopener/);
		}
	});
});
