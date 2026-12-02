import { test, expect } from '@playwright/test';

// One page of every type, at iPhone 13 size with touch
const PAGES = [
	'/',
	'/blog/',
	'/blog/homelab-two-years-later/',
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

test.use({
	viewport: { width: 390, height: 844 },
	deviceScaleFactor: 3,
	isMobile: true,
	hasTouch: true,
});

for (const path of PAGES) {
	test(`every tap target on ${path} is at least 44px`, async ({ page }) => {
		await page.goto(path);
		const small = await page.evaluate(() => {
			const targets = document.querySelectorAll<HTMLElement>(
				'a[href], button, summary, select, textarea, input:not([type="hidden"]), [role="button"]',
			);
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
			const clipped = (el: HTMLElement) => {
				const style = getComputedStyle(el);
				return style.clip === 'rect(0px, 0px, 0px, 0px)' || style.clipPath === 'inset(50%)';
			};
			return [...targets]
				.filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))
				.filter((el) => !el.closest('[inert], [aria-hidden="true"]'))
				.filter((el) => !inSentence(el) && !clipped(el))
				.map((el) => ({ el, box: el.getBoundingClientRect() }))
				.filter(({ box }) => box.width < 44 || box.height < 44)
				.map(({ el, box }) => `${describe(el)} ${Math.round(box.width)}x${Math.round(box.height)}`);
		});
		expect(small, `targets under 44x44 on ${path}`).toEqual([]);
	});
}
