import { test, expect } from '@playwright/test';
import { projects } from '../src/data/projects';

const projectsWithPages = projects.filter((p) => p.page);

test.describe('Work Page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/work');
	});

	test('links to every project that has its own page', async ({ page }) => {
		expect(projectsWithPages.length).toBeGreaterThan(0);
		for (const project of projectsWithPages) {
			await expect(
				page.locator(`main a[href="/work/${project.page!.slug}/"]`).first(),
			).toBeAttached();
		}
	});

	// Every project shows once: the selected works in their section, the rest in their era
	test('lists every project once, selected works first', async ({ page }) => {
		const rows = page.locator('section .work-row');
		const eraCards = page.locator('section .project-card');
		expect((await rows.count()) + (await eraCards.count())).toBe(projects.length);
		const ids = await page.locator('main section[id]').evaluateAll((s) => s.map((el) => el.id));
		expect(ids.slice(0, 2)).toEqual(['selected', 'statement']);
	});

	test('the eras index names each era and jumps to it', async ({ page }) => {
		const links = page.locator('nav[aria-label="Eras"] a');
		expect(await links.count()).toBeGreaterThan(1);
		for (const link of await links.all()) {
			const id = (await link.getAttribute('href'))!.slice(1);
			const name = (await link.locator('span').first().textContent())!.trim();
			await expect(page.locator(`section[id="${id}"] h2`), id).toContainText(name);
		}
		const last = links.last();
		const id = (await last.getAttribute('href'))!.slice(1);
		await last.click();
		await expect(page.locator(`section[id="${id}"] h2`)).toBeInViewport();
	});

	test('the eras index fits the narrowest phone, years and all', async ({ page }) => {
		await page.setViewportSize({ width: 320, height: 640 });
		const rights = await page
			.locator('nav[aria-label="Eras"] a > span')
			.evaluateAll((spans) => spans.map((s) => s.getBoundingClientRect().right));
		expect(rights.length).toBeGreaterThan(2);
		for (const right of rights) expect(right).toBeLessThanOrEqual(320);
	});

	// The hero reel plays each selected work in turn; its caption and link follow the one on screen
	test('the hero reel links to the selected work on screen', async ({ page }) => {
		const reel = page.locator('header a[data-reel-pieces]');
		const pieces: { title: string; href: string }[] = JSON.parse(
			(await reel.getAttribute('data-reel-pieces'))!,
		);
		const slice = Number(await reel.getAttribute('data-reel-slice'));
		await expect(reel).toHaveAttribute('href', pieces[0].href);
		await reel.locator('video').evaluate(
			(v: HTMLVideoElement, t) => {
				Object.defineProperty(v, 'currentTime', { value: t, configurable: true });
				v.dispatchEvent(new Event('timeupdate'));
			},
			slice * 2 + 0.1,
		);
		await expect(reel).toHaveAttribute('href', pieces[2].href);
		await expect(reel.locator('[data-reel-title]')).toHaveText(pieces[2].title);
	});

	test('the GitHub link opens in a new tab', async ({ page }) => {
		const github = page.getByRole('link', { name: /all repos on GitHub/i });
		await expect(github).toHaveAttribute('href', /github\.com/);
		await expect(github).toHaveAttribute('target', '_blank');
		await expect(github).toHaveAttribute('rel', /noopener/);
	});
});

test.describe('Project page', () => {
	test.use({ viewport: { width: 1440, height: 900 } });

	for (const project of projectsWithPages) {
		// Every #fragment pointing at a real id is checked in tests/build-output.test.ts
		test(`${project.page!.slug} has its title and an "On this page" list that scrolls to a section`, async ({
			page,
		}) => {
			await page.goto(`/work/${project.page!.slug}/`);
			await expect(page.locator('main h1')).toContainText(project.title, { ignoreCase: true });

			// A page with a single section gets no "On this page" list (work/[slug].astro)
			const toc = page.getByRole('navigation', { name: 'Sections', exact: true });
			// Not the page's ending (the newsletter ask and More works), which every project has
			const sections = page.locator('article h2[id]:not(#post-newsletter-heading, #more-works)');
			if ((await sections.count()) < 2) {
				await expect(toc).toHaveCount(0);
				return;
			}
			const lastLink = toc.getByRole('link').last();
			const id = (await lastLink.getAttribute('href'))!.slice(1);
			await lastLink.click();
			await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
		});
	}
});
