import { test, expect } from '@playwright/test';

// One page of every type, plus an employer post, whose Written for wraps under the category
const PAGES = [
	'/',
	'/blog/',
	'/blog/homelab-two-years-later/',
	'/blog/aws-identity-center-guide/',
	'/reviews/',
	'/reviews/28-years-later/',
	'/work/',
	'/work/adult-swim-bumper/',
	'/newsletter/',
	'/newsletter/taste-matters-more-with-ai/',
	'/talks/',
	'/papers/sentence-length-punctuation/',
	'/about/',
	'/uses/',
	'/contact/',
	'/featured/',
	'/resume/',
	'/this-page-does-not-exist/',
];

// The smallest phone the site supports, and an iPhone 13
for (const width of [320, 390]) {
	test.describe(`${width}px phone`, () => {
		test.use({
			viewport: { width, height: 844 },
			deviceScaleFactor: 3,
			isMobile: true,
			hasTouch: true,
		});

		for (const path of PAGES) {
			test(`every tap target on ${path} is 44px and has its area to itself`, async ({ page }) => {
				await page.goto(path);
				const { small, overlapping } = await page.evaluate(() => {
					const describe = (el: HTMLElement) => {
						const name = (el.getAttribute('aria-label') || el.textContent || '')
							.trim()
							.replace(/\s+/g, ' ');
						return `<${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}> "${name.slice(0, 40)}"`;
					};
					// WCAG 2.5.8 exempts a link inside a sentence (a note number, a word in a paragraph): the
					// text sets its line height. Walk up through inline wrappers (sup, cite) to the block
					const isInline = (el: Element) => getComputedStyle(el).display.startsWith('inline');
					const inSentence = (el: HTMLElement) => {
						if (!isInline(el)) return false;
						let block = el.parentElement!;
						while (isInline(block) && block.parentElement) block = block.parentElement;
						return (block.textContent ?? '').trim().length > (el.textContent ?? '').trim().length;
					};
					// sr-only, or a skip link waiting for focus: not on screen to tap
					const clipped = (el: HTMLElement) => getComputedStyle(el).clipPath === 'inset(50%)';
					// A closed fold's content is still laid out (it animates open), clipped to nothing by
					// ::details-content, which no ancestor check sees
					const folded = (el: HTMLElement) => {
						const fold = el.closest('details:not([open])');
						return !!fold && !el.closest('summary')?.parentElement?.isSameNode(fold);
					};
					// The part a finger can reach: a card scrolled out of a carousel sits under other
					// content, cut off by the scroller
					const reachable = (el: HTMLElement) => {
						const box = el.getBoundingClientRect();
						let [left, top, right, bottom] = [box.left, box.top, box.right, box.bottom];
						for (let up = el.parentElement; up; up = up.parentElement) {
							const style = getComputedStyle(up);
							if (style.overflowX === 'visible' && style.overflowY === 'visible') continue;
							const edge = up.getBoundingClientRect();
							[left, top] = [Math.max(left, edge.left), Math.max(top, edge.top)];
							[right, bottom] = [Math.min(right, edge.right), Math.min(bottom, edge.bottom)];
						}
						return { left, top, right, bottom };
					};
					const targets = [
						...document.querySelectorAll<HTMLElement>(
							'a[href], button, summary, select, textarea, input:not([type="hidden"]), [role="button"]',
						),
					]
						.filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
						.filter((el) => !el.closest('[inert], [aria-hidden="true"]'))
						.filter((el) => !inSentence(el) && !clipped(el) && !folded(el))
						// A link that passes its taps on isn't a target: /uses' photo picks the nearest pin
						.filter((el) => getComputedStyle(el).pointerEvents !== 'none')
						.map((el) => ({ el, box: el.getBoundingClientRect(), reach: reachable(el) }));

					const small = targets
						.filter(({ box }) => box.width < 44 || box.height < 44)
						.map(
							({ el, box }) => `${describe(el)} ${Math.round(box.width)}x${Math.round(box.height)}`,
						);
					// Two targets whose boxes cross: a tap in the shared strip goes to whichever is on top,
					// so the other is smaller than it measures (a box inside its own parent is one target)
					const overlapping: string[] = [];
					for (const [i, a] of targets.entries()) {
						for (const b of targets.slice(i + 1)) {
							if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
							const across =
								Math.min(a.reach.right, b.reach.right) - Math.max(a.reach.left, b.reach.left);
							const down =
								Math.min(a.reach.bottom, b.reach.bottom) - Math.max(a.reach.top, b.reach.top);
							if (across > 1 && down > 1)
								overlapping.push(
									`${describe(a.el)} and ${describe(b.el)} share ${Math.round(down)}px`,
								);
						}
					}
					return { small, overlapping };
				});
				expect(small, `targets under 44x44 on ${path}`).toEqual([]);
				expect(overlapping, `targets sharing tap area on ${path}`).toEqual([]);
			});
		}
	});
}
