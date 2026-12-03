/**
 * Hover cards for the dots in a post's inline charts (scripts/diagrams). A chart marks a
 * group of dots with data-tips: one record per <circle>, in order, as "title|year|rating|kept"
 * lines. The card shows the dot nearest the pointer within a few units, so 2px dots don't need
 * pixel-perfect aim, and a pink ring marks it. Tapping works the same on touch screens.
 *
 * One listener on the document, not one per chart, so it also works on the copy of a chart the
 * lightbox (ImageLightbox.astro) shows when a reader clicks to zoom.
 *
 * Keyboard: rehype-inline-diagrams.mjs makes a chart with data-tips one tab stop. Focusing it
 * shows the first dot's card; the arrow keys step through the dots left to right (Home and End
 * jump to the ends, Page Up and Page Down ten at a time), Escape closes the card. A screen reader
 * hears each card through a polite live region, since the chart's own role="img" hides its dots.
 *
 * Styled here rather than in article.css: only posts with such charts pay for it, and the
 * article stylesheet is near its budget (tests/bundle-size.test.ts).
 */
const REACH = 12; // SVG units: how far from a dot the pointer can be and still pick it
const TAP_MS = 600; // how long a touch on a dot keeps the lightbox from opening or closing

// -Infinity, not 0: performance.now() starts at 0 when the page loads, so 0 would read as a
// dot tapped at load and swallow every lightbox click in the page's first 600ms
let lastDotTap = -Infinity;
/**
 * True right after a touch picked a chart dot. The lightbox (ImageLightbox.astro,
 * lightbox-gestures.ts) checks it so that tap shows the card instead of opening or closing
 * the zoomed view; a mouse click still zooms.
 */
export const tappedChartDot = (): boolean => performance.now() - lastDotTap < TAP_MS;

interface Dot {
	x: number;
	y: number;
	tip: string[];
}

function cardElement(): HTMLDivElement {
	const card = document.createElement('div');
	card.className = 'chart-tip';
	Object.assign(card.style, {
		position: 'fixed',
		zIndex: '1000',
		pointerEvents: 'none',
		display: 'none',
		maxWidth: '260px',
		padding: '6px 10px',
		background: '#ededed',
		color: '#000',
		borderRadius: '3px',
		boxShadow: '3px 3px 0 #ff4fd8',
		font: "13px/1.35 var(--font-hanken-grotesk, 'Hanken Grotesk'), Arial, sans-serif",
	});
	document.body.append(card);
	return card;
}

/**
 * The card's lines under the title. A record is "title|year|rating|kept" (the script-vs-screen
 * chart), or "title|year|line|line..." when its third field isn't a number: those lines are
 * shown as written, so another chart can say what its dots mean.
 */
export function tipLines([, , third = '', ...rest]: string[]): string[] {
	if (third !== '' && Number.isNaN(Number(third))) return [third, ...rest];
	const lines = [`${rest[0]}% of the script kept`];
	if (third) lines.unshift(`IMDb rating ${Number(third).toFixed(1)}`);
	return lines;
}

/** The card's text, built as nodes so a title is never parsed as HTML. */
function describe(tip: string[]): Node[] {
	const [title, year] = tip;
	const name = document.createElement('strong');
	name.textContent = title;
	const lines = tipLines(tip);
	return [name, ` (${year})`, ...lines.flatMap((line) => [document.createElement('br'), line])].map(
		(part) => (typeof part === 'string' ? document.createTextNode(part) : part),
	);
}

/** Each tip group's dots, read once per group (a lightbox copy is a new group). */
const dotsOf = new WeakMap<SVGGElement, Dot[]>();
function dots(group: SVGGElement): Dot[] {
	let found = dotsOf.get(group);
	if (!found) {
		const records = (group.dataset.tips ?? '').split('\n');
		found = [...group.querySelectorAll('circle')].map((c, i) => ({
			x: Number(c.getAttribute('cx')),
			y: Number(c.getAttribute('cy')),
			tip: (records[i] ?? '').split('|'),
		}));
		dotsOf.set(group, found);
	}
	return found;
}

/** The card's text as one line, for the live region a screen reader hears. */
export function spoken(tip: string[]): string {
	const [title, year] = tip;
	return [`${title} (${year})`, ...tipLines(tip)].join('. ');
}

/** Each tip group's dots in keyboard order: left to right, then top to bottom. */
const keyOrderOf = new WeakMap<SVGGElement, Dot[]>();
function keyOrder(group: SVGGElement): Dot[] {
	let found = keyOrderOf.get(group);
	if (!found) {
		found = [...dots(group)].sort((a, b) => a.x - b.x || a.y - b.y);
		keyOrderOf.set(group, found);
	}
	return found;
}

/** Where a key moves the keyboard's dot from `index` among `count`; null for other keys. */
export function steppedIndex(key: string, index: number, count: number): number | null {
	const step: Record<string, number> = {
		ArrowRight: 1,
		ArrowDown: 1,
		ArrowLeft: -1,
		ArrowUp: -1,
		PageDown: 10,
		PageUp: -10,
	};
	if (key === 'Home') return 0;
	if (key === 'End') return count - 1;
	if (!(key in step)) return null;
	return Math.min(count - 1, Math.max(0, index + step[key]));
}

function liveRegion(): HTMLDivElement {
	const region = document.createElement('div');
	region.setAttribute('aria-live', 'polite');
	// Visually hidden, still read: the usual clip pattern
	Object.assign(region.style, {
		position: 'absolute',
		width: '1px',
		height: '1px',
		overflow: 'hidden',
		clip: 'rect(0 0 0 0)',
		clipPath: 'inset(50%)',
		whiteSpace: 'nowrap',
	});
	document.body.append(region);
	return region;
}

export function initChartTips(): void {
	if (!document.querySelector('figure.diagram g[data-tips]')) return;
	const card = cardElement();
	const region = liveRegion();
	// The dot the keyboard is on, per chart (a lightbox copy is a new chart and starts over)
	const keyIndex = new WeakMap<SVGSVGElement, number>();
	const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
	ring.setAttribute('r', '6');
	ring.setAttribute('fill', 'none');
	ring.setAttribute('stroke', '#ff4fd8');
	ring.setAttribute('stroke-width', '2.5');
	ring.setAttribute('pointer-events', 'none');

	const hide = () => {
		card.style.display = 'none';
		ring.remove();
	};
	/** Ring the dot and put its card near (clientX, clientY); `gap` is the room left above it. */
	const showAt = (svg: SVGSVGElement, dot: Dot, clientX: number, clientY: number, gap: number) => {
		ring.setAttribute('cx', String(dot.x));
		ring.setAttribute('cy', String(dot.y));
		if (ring.ownerSVGElement !== svg) svg.append(ring);
		// An open <dialog> (the lightbox) sits in the top layer, above any z-index: the card
		// has to live inside it to show
		const host = svg.closest('dialog') ?? document.body;
		if (card.parentElement !== host) host.append(card);
		card.replaceChildren(...describe(dot.tip));
		card.style.display = 'block';
		const left = Math.min(clientX + 14, window.innerWidth - card.offsetWidth - 8);
		const top = clientY - card.offsetHeight - gap;
		card.style.left = `${left}px`;
		card.style.top = `${top < 8 ? clientY + 18 : top}px`;
	};
	/** The chart's keyboard dot, carded at its place on screen and read out. */
	const showKeyDot = (svg: SVGSVGElement, announce: boolean) => {
		const group = svg.querySelector<SVGGElement>('g[data-tips]');
		const matrix = svg.getScreenCTM();
		if (!group || !matrix) return;
		const order = keyOrder(group);
		const dot = order[keyIndex.get(svg) ?? 0];
		if (!dot) return;
		const at = new DOMPoint(dot.x, dot.y).matrixTransform(matrix);
		showAt(svg, dot, at.x, at.y, 12);
		if (announce) region.textContent = spoken(dot.tip);
	};
	const focusedChart = (): SVGSVGElement | null => {
		const active = document.activeElement;
		return active instanceof SVGSVGElement && active.querySelector('g[data-tips]') ? active : null;
	};
	const show = (event: PointerEvent) => {
		const svg = (event.target as Element | null)?.closest?.('svg');
		const group = svg?.querySelector<SVGGElement>('g[data-tips]');
		const matrix = svg?.getScreenCTM();
		if (!svg || !group || !matrix) return hide();
		const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		let best: Dot | null = null;
		let bestDistance = REACH * REACH;
		for (const dot of dots(group)) {
			const distance = (dot.x - at.x) ** 2 + (dot.y - at.y) ** 2;
			if (distance < bestDistance) {
				bestDistance = distance;
				best = dot;
			}
		}
		if (!best) return hide();
		if (event.type === 'pointerdown' && event.pointerType !== 'mouse')
			lastDotTap = performance.now();
		// A thumb covers more than a cursor, so a touch gets more room under the card
		showAt(svg, best, event.clientX, event.clientY, event.pointerType === 'mouse' ? 12 : 44);
	};
	document.addEventListener('pointermove', show, { passive: true });
	document.addEventListener('pointerdown', show, { passive: true });
	// Scrolling moves a pointer's dot out from under it, but a focused chart's card follows its dot
	document.addEventListener(
		'scroll',
		() => {
			const svg = focusedChart();
			if (svg && card.style.display === 'block') showKeyDot(svg, false);
			else hide();
		},
		{ passive: true },
	);
	// Only a keyboard focus shows a card: a tap focuses the chart too, and picks its own dot
	document.addEventListener('focusin', (event) => {
		const svg = focusedChart();
		if (svg && event.target === svg && svg.matches(':focus-visible')) showKeyDot(svg, true);
	});
	document.addEventListener('focusout', (event) => {
		if (event.target instanceof SVGSVGElement && event.target.querySelector('g[data-tips]')) hide();
	});
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') return hide();
		const svg = focusedChart();
		const group = svg?.querySelector<SVGGElement>('g[data-tips]');
		if (!svg || !group || event.altKey || event.ctrlKey || event.metaKey) return;
		const next = steppedIndex(event.key, keyIndex.get(svg) ?? 0, keyOrder(group).length);
		if (next === null) return;
		// The arrow keys would otherwise scroll the page
		event.preventDefault();
		keyIndex.set(svg, next);
		showKeyDot(svg, true);
	});
}
