import { test, expect } from '@playwright/test';

// Post rows the list script is currently showing (it hides the rest with display: none)
const SHOWN_ROWS = '#posts-grid > li:not([data-spotlight]):visible';
const SPOTLIGHTS = '#posts-grid > [data-spotlight]:visible';
const FIRST_POSTS = 16;
const MORE_POSTS = 48;

test.describe('Blog Index Page', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/blog');
	});

	test('shows the first page of posts, and more on Show more', async ({ page }) => {
		await expect(page.locator(SHOWN_ROWS)).toHaveCount(FIRST_POSTS);

		await page.getByRole('button', { name: 'Show more posts' }).click();
		await expect(page.locator(SHOWN_ROWS)).toHaveCount(FIRST_POSTS + MORE_POSTS);
	});

	test('picked posts run big between the rows, and only in the default order', async ({ page }) => {
		await expect(page.locator(SPOTLIGHTS)).toHaveCount(3);
		// Each comes after four more rows
		const kinds = await page.locator('#posts-grid > li:visible').evaluateAll((items) =>
			items
				.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
				.map((item) => (item.hasAttribute('data-spotlight') ? 'B' : 'r'))
				.join(''),
		);
		expect(kinds).toBe('rrrrBrrrrBrrrrBrrrr');

		// A picked post has no row of its own until search or Popular needs it
		const slug = 'why-i-use-doom-to-visualize-mcp-data';
		const row = page.locator(`${SHOWN_ROWS} >> a.card-link[href="/blog/${slug}/"]`);
		await expect(row).toHaveCount(0);
		await page.getByPlaceholder(/search/i).fill('mcp server inside doom');
		await expect(row).toHaveCount(1);
		await expect(page.locator(SPOTLIGHTS)).toHaveCount(0);
		await page.getByPlaceholder(/search/i).fill('');
		await expect(page.locator(SPOTLIGHTS)).toHaveCount(3);
		await page.getByRole('button', { name: 'Popular' }).click();
		await expect(page.locator(SPOTLIGHTS)).toHaveCount(0);
	});

	test('phones can reach the post whose big picture they skip', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		const href = await page.locator('#first-screen > div > a').first().getAttribute('href');
		await expect(page.locator(`#posts-grid a.card-link[href="${href}"]`)).toBeVisible();
	});

	test('Pick another swaps the post, its picture and its topic together', async ({ page }) => {
		const box = page.locator('[data-random-post]');
		const link = box.locator('[data-random-link]');
		const before = await link.getAttribute('href');
		await box.getByRole('button', { name: 'Pick another' }).click();
		await expect(link).not.toHaveAttribute('href', before!);
		const slug = (await link.getAttribute('href'))!.split('/')[2];
		await expect(box.locator('img')).toHaveAttribute('src', new RegExp(`/${slug}/`));
		await expect(box.locator('[data-random-topic]')).not.toBeEmpty();
	});

	test('a row opens its post from anywhere, and its Written for link still opens its own page', async ({
		page,
	}) => {
		const row = page.locator(SHOWN_ROWS).first();
		const href = await row.locator('a.card-link').getAttribute('href');
		// A real click on the date line, which the title link's ::after covers
		await row.scrollIntoViewIfNeeded();
		const box = (await row.locator('time').first().boundingBox())!;
		await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
		await expect(page).toHaveURL(new RegExp(`${href}$`));

		await page.goto('/blog');
		await page.locator('#posts-grid a[href^="/blog/written-for/"]').first().click();
		await expect(page).toHaveURL(/\/blog\/written-for\/[\w-]+\/$/);
	});

	test('search narrows the list to matching posts and counts them', async ({ page }) => {
		await page.getByPlaceholder(/search/i).fill('homelab');

		await expect(page.locator('#results-count')).toHaveText(/^\d+ posts? found$/);
		const rows = page.locator(SHOWN_ROWS);
		expect(await rows.count()).toBeGreaterThan(0);
		expect(await rows.count()).toBeLessThanOrEqual(FIRST_POSTS);
	});

	test('search forgives spacing and typos', async ({ page }) => {
		const search = page.getByPlaceholder(/search/i);
		const firstRow = page.locator(SHOWN_ROWS).first();
		for (const query of ['open tofu', 'opne tofu', 'opentofu proxmx']) {
			await search.fill(query);
			await expect(firstRow).toContainText(/opentofu/i);
		}
	});

	test('search shows no results message for invalid query', async ({ page }) => {
		await page.getByPlaceholder(/search/i).fill('xyznonexistentpost123');
		await expect(page.getByText(/no posts match that search/i)).toBeVisible();
		await expect(page.locator(SHOWN_ROWS)).toHaveCount(0);
	});

	test('Popular sort puts a most-read post first, and ten posts carry the flame', async ({
		page,
	}) => {
		const flame = 'One of my 10 most-read posts';
		await expect(page.locator('#posts-grid').getByText(flame, { exact: true })).toHaveCount(10);

		const popular = page.getByRole('button', { name: 'Popular' });
		await popular.click();
		await expect(popular).toHaveAttribute('aria-pressed', 'true');
		await expect(page.getByRole('button', { name: 'Newest' })).toHaveAttribute(
			'aria-pressed',
			'false',
		);
		const firstShown = page.locator(SHOWN_ROWS).first();
		await expect(firstShown.getByText(flame, { exact: true })).toBeAttached();
	});

	test('Tab and screen readers meet the rows in the order they show on screen', async ({
		page,
	}) => {
		const grid = page.locator('#posts-grid');
		const tops = () =>
			page
				.locator('#posts-grid > li:visible')
				.evaluateAll((rows) =>
					rows.map((row) => Math.round(row.getBoundingClientRect().top + scrollY)),
				);
		const expectScreenOrder = async () => {
			await expect(grid).not.toHaveClass(/sort-in/); // rows slide in after a sort
			const found = await tops();
			expect(found.length).toBeGreaterThan(1);
			expect(found).toEqual(found.toSorted((a, b) => a - b));
		};
		const links = () =>
			grid
				.locator(':scope > li:visible')
				.evaluateAll((rows) => rows.map((row) => row.querySelector('a')?.getAttribute('href')));
		const newest = await links();

		await page.getByRole('button', { name: 'Popular' }).click();
		expect(await links()).not.toEqual(newest);
		await expectScreenOrder();
		await page.getByPlaceholder(/search/i).fill('home assistant');
		await expectScreenOrder();
		await page.getByPlaceholder(/search/i).fill('');
		await page.getByRole('button', { name: 'Newest' }).click();
		await expectScreenOrder();
		expect(await links()).toEqual(newest);
	});

	test('a category link opens its page with that category marked current', async ({ page }) => {
		const categories = page.getByRole('navigation', { name: 'Blog categories' });
		const category = categories.locator('a[href^="/blog/category/"]').first();
		const href = await category.getAttribute('href');

		await category.click();
		await expect(page).toHaveURL(href!);
		await expect(
			page.getByRole('navigation', { name: 'Blog categories' }).locator(`a[href="${href}"]`),
		).toHaveAttribute('aria-current', 'page');
		expect(await page.locator(SHOWN_ROWS).count()).toBeGreaterThan(0);
	});

	test("category and written-for pages don't repeat their own tag on every row", async ({
		page,
	}) => {
		await page.goto('/blog/category/ai/');
		await expect(page.locator('#posts-grid').getByText('AI', { exact: true })).toHaveCount(0);
		await page.goto('/blog/written-for/cdata/');
		await expect(page.locator('#posts-grid').getByText('Written for CData')).toHaveCount(0);
	});
});

test.describe('Individual Blog Post', () => {
	test("a post's clips play one at a time, the one most in view", async ({ page }) => {
		await page.goto('/blog/recording-setup-tour/');
		const lighting = (name: string) => page.locator(`.prose video[src*="${name}"]`);
		// Center the middle lighting clip; its neighbors are partly on screen too
		await lighting('lighting-2').evaluate((video) => video.scrollIntoView({ block: 'center' }));
		await expect
			.poll(() => lighting('lighting-2').evaluate((v: HTMLVideoElement) => !v.paused))
			.toBe(true);
		for (const name of ['lighting-1', 'lighting-3'])
			expect(await lighting(name).evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
	});

	test('blog post page loads correctly', async ({ page }) => {
		await page.goto('/blog');
		const postLinks = page.locator('a[href*="/blog/"]').filter({ hasNotText: /category|blog$/i });
		await postLinks.first().click();

		await expect(page.locator('h1')).toBeVisible();

		const content = page.locator('.prose, main p').first();
		await expect(content).toBeVisible();
	});

	test('blog post has readable content', async ({ page }) => {
		await page.goto('/blog');
		const postLinks = page.locator('a[href*="/blog/"]').filter({ hasNotText: /category|blog$/i });
		await postLinks.first().click();

		const mainContent = page.locator('main, article').first();
		const textContent = await mainContent.textContent();
		expect(textContent?.trim().length).toBeGreaterThan(200);
	});

	test('a picture opens full size in a lightbox and Escape closes it', async ({ page }) => {
		await page.goto('/blog/why-clickhouse-should-be-your-next-database/');
		// A keyboard reaches a real button after the picture; a mouse clicks the picture
		const opener = page.getByRole('button', { name: 'Enlarge image', exact: true }).first();
		const lightbox = page.locator('#image-lightbox');
		await opener.focus();
		await expect(opener).toBeInViewport();
		await page.keyboard.press('Enter');
		await expect(lightbox).toBeVisible();
		await expect(lightbox.locator('img')).toHaveAttribute('src', /\.webp$/);
		await page.keyboard.press('Escape');
		await expect(lightbox).toBeHidden();
		await expect(opener).toBeFocused();
		await page.locator('.prose img.cursor-zoom-in').first().click();
		await expect(lightbox).toBeVisible();
	});

	test('between two clips fully on screen, the one nearer the middle plays', async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 1100 });
		await page.goto('/blog/recording-setup-tour/');
		const lighting = (name: string) => page.locator(`.prose video[src*="${name}"]`);
		// Both lighting-2 and lighting-3 fully on screen, lighting-3 a little nearer the middle
		await page.evaluate(() => {
			const [two, three] = ['lighting-2', 'lighting-3'].map((name) =>
				document.querySelector(`.prose video[src*="${name}"]`)!.getBoundingClientRect(),
			);
			const centers = (two.top + two.bottom + three.top + three.bottom) / 4 + scrollY;
			scrollTo(0, centers + 60 - innerHeight / 2);
		});
		await expect
			.poll(() => lighting('lighting-3').evaluate((v: HTMLVideoElement) => !v.paused))
			.toBe(true);
		expect(await lighting('lighting-2').evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
	});

	test('a long press on the enlarged picture pans instead of opening the image menu', async ({
		page,
	}) => {
		await page.goto('/blog/why-clickhouse-should-be-your-next-database/');
		const picture = page.locator('.prose img.cursor-zoom-in').first();
		await picture.scrollIntoViewIfNeeded();
		await picture.click();
		const enlarged = page.locator('#image-lightbox img');
		await expect(enlarged).toBeVisible();
		await expect(enlarged).toHaveCSS('user-select', 'none');
		// The press lands on the Close button, which the gestures skip: a synthetic pointer
		// can't be captured, and only its type matters here
		const menuBlocked = (pointerType: string) =>
			enlarged.evaluate((img, type) => {
				const close = img.closest('dialog')!.querySelector('button')!;
				close.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: type }));
				const menu = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
				img.dispatchEvent(menu);
				return menu.defaultPrevented;
			}, pointerType);
		expect(await menuBlocked('touch')).toBe(true);
		expect(await menuBlocked('mouse')).toBe(false);
	});

	test('a double-tap zooms the enlarged picture and a swipe down closes it', async ({ page }) => {
		await page.goto('/blog/why-clickhouse-should-be-your-next-database/');
		const picture = page.locator('.prose img.cursor-zoom-in').first();
		await picture.scrollIntoViewIfNeeded();
		await picture.click();
		const lightbox = page.locator('#image-lightbox');
		const enlarged = lightbox.locator('img');
		await expect(lightbox).toBeVisible();
		// The opening morph takes input only once it has landed
		await expect(lightbox).not.toHaveAttribute('data-morph');
		const { width, height } = page.viewportSize()!;
		await page.mouse.dblclick(width / 2, height / 2);
		await expect(enlarged).toHaveCSS('transform', /matrix\(2\.5,/);
		await page.mouse.dblclick(width / 2, height / 2);
		await expect(enlarged).toHaveCSS('transform', 'none');
		await page.mouse.move(width / 2, height / 3);
		await page.mouse.down();
		await page.mouse.move(width / 2, height / 3 + 200, { steps: 8 });
		await page.mouse.up();
		await expect(lightbox).toBeHidden();
	});

	test('closing the lightbox while it opens plays the grow backwards', async ({ page }) => {
		await page.goto('/blog/why-clickhouse-should-be-your-next-database/');
		const picture = page.locator('.prose img.cursor-zoom-in').first();
		await picture.scrollIntoViewIfNeeded();
		await picture.click();
		// Close it partway through the 250ms grow: the same morph should run backwards from
		// there, not snap fully open and start a new shrink. Waits on the animation's own
		// clock, not a fixed delay, so a slow machine still closes mid-grow.
		const reversed = await page.evaluate(async () => {
			const group = () =>
				document
					.getAnimations()
					.find(
						(a) =>
							(a.effect as KeyframeEffect).pseudoElement ===
							'::view-transition-group(lightbox-morph)',
					);
			const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
			while (!(Number(group()?.currentTime) >= 100)) await frame();
			const growing = group()!;
			document.querySelector<HTMLButtonElement>('#image-lightbox button')!.click();
			await frame();
			return { sameAnimation: group() === growing, playbackRate: growing.playbackRate };
		});
		expect(reversed).toEqual({ sameAnimation: true, playbackRate: -1 });
		await expect(page.locator('#image-lightbox')).toBeHidden();
	});

	test('closing the lightbox before its grow starts throws no error', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (error) => errors.push(error.message));
		await page.goto('/blog/why-clickhouse-should-be-your-next-database/');
		const picture = page.locator('.prose img.cursor-zoom-in').first();
		await picture.scrollIntoViewIfNeeded();
		// The close's transition skips the opening one before it animates (CI's script policy
		// check hit this on 2026-12-18: "Transition was skipped. New ViewTransition started")
		await picture.evaluate(async (img: HTMLElement) => {
			const dialog = document.querySelector<HTMLDialogElement>('#image-lightbox')!;
			img.click();
			// The dialog opens in the transition's update, a frame or so before the grow animates
			while (!dialog.open) await new Promise((resolve) => setTimeout(resolve));
			dialog.querySelector('button')!.click();
		});
		await expect(page.locator('#image-lightbox')).toBeHidden();
		await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
		expect(errors).toEqual([]);
	});

	test('an enlarged collage gets its own ids, so its shadows still point at its own filters', async ({
		page,
	}) => {
		await page.goto('/blog/sentence-length-semicolons-punctuation/');
		const collage = page
			.locator('.prose .diagram', {
				has: page.getByRole('img', { name: /^Paper collage on black/ }),
			})
			.getByRole('button', { name: 'Enlarge diagram' });
		await collage.focus();
		await page.keyboard.press('Enter');
		const copy = page.locator('#image-lightbox .diagram-enlarged svg');
		await expect(copy).toBeVisible();
		const { repeated, broken } = await page.evaluate(() => {
			const ids = [...document.querySelectorAll('[id]')].map((element) => element.id);
			const refs = [...document.querySelectorAll('#image-lightbox svg [filter]')].map((element) =>
				element.getAttribute('filter')!.slice(5, -1),
			);
			return {
				repeated: ids.filter((id, i) => ids.indexOf(id) !== i),
				broken: refs.filter((id) => !document.querySelector(`#image-lightbox #${CSS.escape(id)}`)),
			};
		});
		expect(repeated).toEqual([]);
		expect(broken).toEqual([]);
	});

	test("an enlarged diagram's handwriting points at its own copy of each letter", async ({
		page,
	}) => {
		await page.goto(
			'/blog/adding-custom-domain-names-on-your-internal-network-using-nginx-proxy-manager-and-pi-hole/',
		);
		const diagram = page
			.locator('.prose .diagram', {
				has: page.getByRole('img', { name: /^Two ways to get a certificate/ }),
			})
			.getByRole('button', { name: 'Enlarge diagram' });
		await diagram.focus();
		await page.keyboard.press('Enter');
		await expect(page.locator('#image-lightbox .diagram-enlarged > svg')).toBeVisible();
		const { letters, broken } = await page.evaluate(() => {
			const hrefs = [...document.querySelectorAll('#image-lightbox svg use')].map((use) =>
				use.getAttribute('href')!.slice(1),
			);
			return {
				letters: hrefs.length,
				broken: hrefs.filter((id) => !document.querySelector(`#image-lightbox #${CSS.escape(id)}`)),
			};
		});
		expect(letters).toBeGreaterThan(10);
		expect(broken).toEqual([]);
	});
});

test.describe('Film review frame pairs', () => {
	test.use({ viewport: { width: 1440, height: 900 } });

	test('an early frame pair keeps clear of the credits in the margin', async ({ page }) => {
		await page.goto('/reviews/mutiny-2026/');
		const credits = await page.locator('.review-credits-margin').boundingBox();
		await expect(page.locator('figure.frame-pair').first()).toHaveClass(/beside-credits/);
		for (const pair of await page.locator('figure.frame-pair').all()) {
			const box = (await pair.boundingBox())!;
			const overlaps = box.x + box.width > credits!.x && box.y < credits!.y + credits!.height;
			expect(overlaps).toBe(false);
		}
	});

	test("a comparison's clips play together, in step (Joe, 2026-11-28)", async ({ page }) => {
		await page.goto('/reviews/three-colours-blue/');
		// The comparison: a figure with two frames (a lone loop has a wide figure of its own too)
		const clips = page.locator('figure.frame-pair:has(.frame-pair-cell + .frame-pair-cell) video');
		await expect(clips).toHaveCount(2);
		await clips.first().evaluate((video) => video.scrollIntoView({ block: 'center' }));
		const state = () =>
			clips.evaluateAll((videos: HTMLVideoElement[]) => ({
				playing: videos.filter((v) => !v.paused).length,
				apart: Math.abs(videos[0].currentTime - videos[1].currentTime),
				started: videos[0].currentTime > 1,
			}));
		await expect.poll(async () => (await state()).playing).toBe(2);
		await expect.poll(async () => (await state()).started).toBe(true);
		expect((await state()).apart).toBeLessThan(0.3);
		// Pausing one from its controls pauses both
		await clips.first().evaluate((v: HTMLVideoElement) => v.pause());
		await expect.poll(async () => (await state()).playing).toBe(0);
	});

	test("a clip shows its controls only on hover, so they don't cover its subtitle (Joe, 2026-11-30)", async ({
		page,
	}) => {
		await page.goto('/reviews/con-air/');
		const clip = page.locator('video[data-autoplay-in-view]').first();
		await clip.scrollIntoViewIfNeeded();
		await expect(clip).not.toHaveJSProperty('controls', true);
		await clip.hover();
		await expect(clip).toHaveJSProperty('controls', true);
		await page.mouse.move(2, 2);
		await expect(clip).toHaveJSProperty('controls', false);
		await clip.focus();
		await expect(clip).toHaveJSProperty('controls', true);
	});

	test('frames in a comparison stack, never side by side (Joe, 2026-11-27)', async ({ page }) => {
		await page.goto('/reviews/street-fighter-2026/');
		const cells = page.locator('figure.frame-pair').first().locator('.frame-pair-cell');
		const [first, second] = [
			(await cells.nth(0).boundingBox())!,
			(await cells.nth(1).boundingBox())!,
		];
		expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
		expect(second.width).toBeGreaterThan(640);
	});
});

test.describe('Blog search analytics', () => {
	// Record what the page sends to Plausible instead of loading it
	test.beforeEach(async ({ page }) => {
		await page.addInitScript(() => {
			const sent: unknown[] = [];
			Object.defineProperty(window, 'plausibleSent', { value: sent });
			Object.defineProperty(window, 'plausible', {
				get: () => (name: string, options?: { props?: unknown }) =>
					sent.push([name, options?.props]),
				set: () => {},
			});
		});
		await page.goto('/blog');
	});

	const blogSearches = (page: import('@playwright/test').Page) =>
		page.evaluate(() =>
			(window as unknown as { plausibleSent: [string, unknown][] }).plausibleSent.filter(
				([name]) => name === 'Blog Search',
			),
		);

	test('sends whether anything matched, never the words typed', async ({ page }) => {
		const search = page.getByPlaceholder(/search/i);
		await search.fill('homelab');
		await expect.poll(() => blogSearches(page)).toEqual([['Blog Search', { results: 'some' }]]);
		await search.fill('zzqxv nothing matches this');
		await expect.poll(() => blogSearches(page)).toHaveLength(2);
		expect((await blogSearches(page))[1]).toEqual(['Blog Search', { results: 'none' }]);
	});
});

test('a code block Copy names its code, starting with the word on show', async ({ page }) => {
	await page.goto('/blog/aws-identity-center-guide/');
	const copy = page.locator('.prose pre[data-language="bash"] .copy-button').first();
	// "Copy bash code", not a bare "Copy" repeated on every block (WCAG 2.5.3)
	await expect(copy).toHaveAccessibleName('Copy bash code');
	await expect(copy).toHaveText(/^Copy/);
});

// The block's own line height is the floor for every line in it, so when it kept the prose's
// 33px, a two-line query took the room of three (2026-12-28)
test('code lines sit as close as the code asks, not at the line height of the text', async ({
	page,
}) => {
	await page.goto('/blog/mongodb-aggregation-pipeline-queries-vs-sql-queries/');
	const { pitch, wanted } = await page
		.locator('.prose pre code')
		.first()
		.evaluate((code) => {
			const [first, second] = code.querySelectorAll('.line');
			return {
				pitch: second.getBoundingClientRect().top - first.getBoundingClientRect().top,
				wanted: parseFloat(getComputedStyle(code).fontSize) * 1.7,
			};
		});
	expect(Math.abs(pitch - wanted)).toBeLessThan(1.5);
});

test('on a laptop the spine lists the sections, lights the one you are in and takes a signup', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/blog/homelab-network-setup/');
	const links = page.locator('.spine-rail-list a');
	await expect(links.first()).toBeInViewport();
	// The right margin doesn't repeat it
	await expect(page.locator('#toc-nav')).toBeHidden();
	const split = links.filter({ hasText: 'Setting up the split' });
	await split.click();
	await expect(split).toHaveAttribute('aria-current', 'location');
	// The last section is too short to scroll up to the line, and still lights when picked
	await links.last().click();
	await expect(links.last()).toHaveAttribute('aria-current', 'location');

	await page.getByRole('button', { name: 'Subscribe' }).first().click();
	await expect(page.locator('#newsletter-email-spine')).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.locator('#spine-subscribe')).toBeHidden();
	// Tabbing on closes it, so it never covers what has the focus
	await page.keyboard.press('Enter');
	await expect(page.locator('#newsletter-email-spine')).toBeFocused();
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await expect(page.locator('#spine-subscribe')).toBeHidden();
	// Signups come first: the footer keeps its own form (DECISIONS.md 2026-12-28)
	await expect(page.locator('#site-footer form.newsletter-signup')).toHaveCount(1);
});

test("a post's own hero caption replaces its picture description", async ({ page }) => {
	await page.goto('/blog/followspot-local-whisper-teleprompter/');
	await expect(page.locator('.masthead-caption')).toHaveText(/keeping its place in a bread/);
});

// Notes float in the margin, and a float whose box is zero wide doesn't push a code block aside
// (--margin-gap, article.css): 22 blocks once ran under their notes
test('code runs across an empty margin and keeps clear of a note beside it', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const blocks = async (path: string) => {
		await page.goto(path);
		return page.evaluate(() => {
			const notes = [...document.querySelectorAll('.margin-note, .margin-figure, .margin-toc')]
				.map((note) => note.getBoundingClientRect())
				.filter((box) => box.height);
			return [...document.querySelectorAll('.wide-block > *')].map((block) => {
				const box = block.getBoundingClientRect();
				const beside = notes.some((n) => n.top < box.bottom - 1 && n.bottom > box.top + 1);
				return { beside, width: Math.round(box.width) };
			});
		});
	};
	const open = await blocks('/blog/mongodb-aggregation-pipeline-queries-vs-sql-queries/');
	expect(open.some((b) => !b.beside && b.width === 928)).toBe(true);
	const noted = await blocks('/blog/building-cloud-asset-inventory-with-gcp/');
	expect(noted.some((b) => b.beside)).toBe(true);
	for (const block of noted.filter((b) => b.beside)) expect(block.width).toBeLessThanOrEqual(640);
});
