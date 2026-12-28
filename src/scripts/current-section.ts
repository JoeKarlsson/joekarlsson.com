// Which section of an article is being read: the last heading at or above a line under the
// nav. "On this page" (TableOfContents.astro) watches, and sends it as a `current-section` event
// to the spine (SpineRail.astro) and the phone bar (SectionJump.astro, reading-context.ts).

export interface CurrentSection {
	/** The section's heading; empty above the first one and past the end */
	name: string;
	/** Links (#slug) to every section up to and including it */
	reached: string[];
}

/** Just past the lowest spot a jump lands: chapter openers leave room for their numeral. */
function readingLine(headings: (HTMLElement | null)[]): number {
	const root = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
	const margins = headings.map(
		(el) => (el && parseFloat(getComputedStyle(el).scrollMarginTop)) || 0,
	);
	return root + Math.max(0, ...margins) + 10;
}

/**
 * Calls onChange with the current heading's index, -1 above the first one, now and each time
 * it changes. An IntersectionObserver says when a heading crosses the line, so scrolling
 * measures nothing (Modern Web Guidance, scrollspy). Its root runs from far above the page
 * down to the line, so a heading is in it once it's at or above the line. Chrome's native
 * scroll-target-group isn't used: it moves the highlight to the next section about 150px
 * sooner than this line does.
 */
export function watchCurrentSection(
	headings: (HTMLElement | null)[],
	onChange: (index: number) => void,
): void {
	let current: number | undefined;
	let reached = -1;
	let clicked: number | undefined;
	let landed = false;
	const update = () => {
		const index = clicked ?? reached;
		if (index === current) return;
		current = index;
		onChange(index);
	};
	let line = readingLine(headings);
	// Measured once, for the first paint
	reached = headings.findLastIndex((el) => el && el.getBoundingClientRect().top <= line);
	update();

	// A short last section can't scroll up to the line, so the one you clicked stays lit until
	// you scroll
	document.addEventListener('click', (event) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
		const index = link
			? headings.findIndex((el) => el?.id === decodeURIComponent(link.hash.slice(1)))
			: -1;
		if (index < 0) return;
		clicked = index;
		landed = false;
		update();
	});
	const release = () => {
		clicked = undefined;
		update();
	};
	for (const type of ['wheel', 'touchmove', 'keydown', 'pointerdown']) {
		addEventListener(type, release, { passive: true });
	}
	// Dragging the scrollbar sends none of those, only a scroll after the jump's own has ended
	addEventListener('scrollend', () => (landed = true));
	addEventListener('scroll', () => landed && release(), { passive: true });

	const above = new Set<number>();
	let observer: IntersectionObserver | undefined;
	const observe = () => {
		line = readingLine(headings);
		observer?.disconnect();
		above.clear();
		observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const index = headings.indexOf(entry.target as HTMLElement);
					if (entry.isIntersecting) above.add(index);
					else above.delete(index);
				}
				reached = above.size ? Math.max(...above) : -1;
				update();
			},
			{ rootMargin: `1000000px 0px ${line - innerHeight}px 0px` },
		);
		for (const el of headings) if (el) observer.observe(el);
	};
	observe();
	// The line sits a fixed distance from the top, so a new window height moves the root's bottom
	addEventListener('resize', observe);
}
