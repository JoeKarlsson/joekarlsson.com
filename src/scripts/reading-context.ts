// Phones, on a post: once the post's title scrolls up under the nav bar, the bar
// shows the post's category, the minutes left and the section you're in (its title before the
// first one), and opens the section list (SectionJump.astro), with a pink line along
// its bottom edge for how far through the post you are. Header.astro draws the
// pieces; this fills them in from the <article>'s data attributes (BlogPost.astro).

import type { CurrentSection } from './current-section';

/** How far through the body, 0 to 1: 0 while its top is still below the bar, 1 once its bottom is on screen. */
export function readingProgress(
	bodyTop: number,
	bodyHeight: number,
	barBottom: number,
	viewportHeight: number,
): number {
	const scrollable = bodyHeight - (viewportHeight - barBottom);
	if (scrollable <= 0) return 1;
	return Math.min(1, Math.max(0, (barBottom - bodyTop) / scrollable));
}

/** "Homelab, 15 min left": the category and the minutes still to read, either one optional. */
export function contextMeta(
	category: string | undefined,
	minutes: number,
	progress: number,
): string {
	const left = Math.ceil(minutes * (1 - progress));
	const time = minutes ? (left > 0 ? `${left} min left` : 'Done') : '';
	return [category, time].filter(Boolean).join(', ');
}

export function initReadingContext(nav: HTMLElement): void {
	const article = document.querySelector<HTMLElement>('article[data-post-title]');
	if (!article) return;
	const title = article.querySelector('h1');
	const body = article.querySelector<HTMLElement>('.prose');
	const meta = nav.querySelector('[data-context-meta]');
	const name = nav.querySelector('[data-context-title]');
	const line = nav.querySelector<HTMLElement>('[data-read-progress]');
	if (!title || !body || !meta || !name || !line) {
		throw new Error('reading context: a post needs an h1 and .prose, the nav its context slots');
	}
	const postTitle = article.dataset.postTitle!;
	name.textContent = postTitle;
	document.addEventListener('current-section', (event) => {
		name.textContent = (event as CustomEvent<CurrentSection>).detail.name || postTitle;
	});
	// A post with no sections has no list to open, nor does a browser without popovers
	nav.querySelector<HTMLButtonElement>('.reading-context')!.disabled =
		!document.getElementById('section-jump') || !('popover' in HTMLElement.prototype);
	const category = article.dataset.postCategory;
	const minutes = Number(article.dataset.readingTime) || 0;

	const update = () => {
		const barBottom = nav.getBoundingClientRect().bottom;
		const showing = title.getBoundingClientRect().bottom < barBottom;
		nav.toggleAttribute('data-context-on', showing);
		if (!showing) return;
		const rect = body.getBoundingClientRect();
		const progress = readingProgress(rect.top, rect.height, barBottom, innerHeight);
		// scale, not width: no layout on every scroll. CSS drives it where it can (global.css)
		if (!CSS.supports('animation-timeline: view()')) line.style.scale = `${progress} 1`;
		meta.textContent = contextMeta(category, minutes, progress);
	};
	addEventListener('scroll', update, { passive: true });
	// The phone line's scroll timeline starts under the bar (global.css), which CSS can't measure
	const measureBar = () =>
		document.documentElement.style.setProperty(
			'--phone-bar-height',
			`${nav.getBoundingClientRect().bottom}px`,
		);
	measureBar();
	addEventListener('resize', () => {
		measureBar();
		update();
	});
	update();
	// A reload that restores the scroll mid-post shows the bar at once, without fading it in
	nav
		.querySelectorAll('.reading-context, .read-line')
		.forEach((el) => el.getAnimations().forEach((animation) => animation.finish()));
}
