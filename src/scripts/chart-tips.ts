/**
 * Hover cards for the marks in a post's inline charts (scripts/diagrams). A chart marks a
 * group with data-tips: one record per <circle>, <rect> or <line> in it, in order, as
 * "title|year|line|line..." (or the script-vs-screen "title|year|rating|kept"). An SVG can hold
 * several such groups. The card shows the mark nearest the pointer within a few units, so thin
 * marks don't need pixel-perfect aim, and a pink ring marks the nearest point. Tapping works the same on touch screens.
 *
 * One listener on the document, not one per chart, so it also works on the copy of a chart the
 * lightbox (ImageLightbox.astro) shows when a reader clicks to zoom.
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

/**
 * A mark a reader can point at: a dot (circle), a bar or cell or strip row (rect), or a line.
 * A rect may carry data-minutes, one character per minute naming the language heard most in
 * it (decoded with its group's data-langs, "c=Name;c=Name"), so pointing along a film's strip
 * also names that minute's language.
 */
export interface Mark {
	kind: 'point' | 'rect' | 'line';
	x: number;
	y: number;
	w: number; // rect width, or a line's x2
	h: number; // rect height, or a line's y2
	tip: string[];
	minutes?: string;
	langs?: Map<string, string>;
}

/** The point of a mark nearest to (px, py), where the ring goes. */
export function nearestPoint(m: Mark, px: number, py: number): [number, number] {
	if (m.kind === 'point') return [m.x, m.y];
	if (m.kind === 'rect')
		return [Math.min(Math.max(px, m.x), m.x + m.w), Math.min(Math.max(py, m.y), m.y + m.h)];
	const dx = m.w - m.x;
	const dy = m.h - m.y;
	const len = dx * dx + dy * dy;
	const t = len ? Math.min(1, Math.max(0, ((px - m.x) * dx + (py - m.y) * dy) / len)) : 0;
	return [m.x + t * dx, m.y + t * dy];
}

/** The minute line for a pointer over a strip row, e.g. "Minute 38: German". */
export function minuteLine(m: Mark, px: number): string | null {
	if (!m.minutes || !m.langs || m.kind !== 'rect' || !m.w) return null;
	const i = Math.min(
		m.minutes.length - 1,
		Math.max(0, Math.floor(((px - m.x) / m.w) * m.minutes.length)),
	);
	const name = m.langs.get(m.minutes[i]);
	return name ? `Minute ${i + 1}: ${name}` : `Minute ${i + 1}: no speech`;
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
function describe(tip: string[], extra: string | null): Node[] {
	const [title, year] = tip;
	const name = document.createElement('strong');
	name.textContent = title;
	const lines = [...tipLines(tip), ...(extra ? [extra] : [])];
	return [name, ` (${year})`, ...lines.flatMap((line) => [document.createElement('br'), line])].map(
		(part) => (typeof part === 'string' ? document.createTextNode(part) : part),
	);
}

const num = (el: Element, attr: string) => Number(el.getAttribute(attr) ?? 0);

/** Every tip group's marks in an SVG, read once per SVG (a lightbox copy is a new SVG). */
const marksOf = new WeakMap<SVGSVGElement, Mark[]>();
function marks(svg: SVGSVGElement): Mark[] {
	let found = marksOf.get(svg);
	if (!found) {
		found = [...svg.querySelectorAll<SVGGElement>('g[data-tips]')].flatMap((group) => {
			const records = (group.dataset.tips ?? '').split('\n');
			const langs = group.dataset.langs
				? new Map(group.dataset.langs.split(';').map((pair) => pair.split('=') as [string, string]))
				: undefined;
			return [...group.querySelectorAll('circle, rect, line')].map((el, i): Mark => {
				const tip = (records[i] ?? '').split('|');
				if (el.tagName === 'circle')
					return { kind: 'point', x: num(el, 'cx'), y: num(el, 'cy'), w: 0, h: 0, tip };
				if (el.tagName === 'line')
					return {
						kind: 'line',
						x: num(el, 'x1'),
						y: num(el, 'y1'),
						w: num(el, 'x2'),
						h: num(el, 'y2'),
						tip,
					};
				return {
					kind: 'rect',
					x: num(el, 'x'),
					y: num(el, 'y'),
					w: num(el, 'width'),
					h: num(el, 'height'),
					tip,
					minutes: el.getAttribute('data-minutes') ?? undefined,
					langs,
				};
			});
		});
		marksOf.set(svg, found);
	}
	return found;
}

export function initChartTips(): void {
	if (!document.querySelector('figure.diagram g[data-tips]')) return;
	const card = cardElement();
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
	const show = (event: PointerEvent) => {
		const svg = (event.target as Element | null)?.closest?.('svg');
		const matrix = svg?.getScreenCTM();
		if (!svg || !matrix || !svg.querySelector('g[data-tips]')) return hide();
		const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		let best: Mark | null = null;
		let bestPoint: [number, number] = [0, 0];
		let bestDistance = REACH * REACH;
		for (const mark of marks(svg)) {
			const [nx, ny] = nearestPoint(mark, at.x, at.y);
			const distance = (nx - at.x) ** 2 + (ny - at.y) ** 2;
			if (distance < bestDistance) {
				bestDistance = distance;
				best = mark;
				bestPoint = [nx, ny];
			}
		}
		if (!best) return hide();
		if (event.type === 'pointerdown' && event.pointerType !== 'mouse')
			lastDotTap = performance.now();
		ring.setAttribute('cx', String(bestPoint[0]));
		ring.setAttribute('cy', String(bestPoint[1]));
		if (ring.ownerSVGElement !== svg) svg.append(ring);
		// An open <dialog> (the lightbox) sits in the top layer, above any z-index: the card
		// has to live inside it to show
		const host = svg.closest('dialog') ?? document.body;
		if (card.parentElement !== host) host.append(card);
		card.replaceChildren(...describe(best.tip, minuteLine(best, at.x)));
		card.style.display = 'block';
		const left = Math.min(event.clientX + 14, window.innerWidth - card.offsetWidth - 8);
		// A thumb covers more than a cursor, so a touch gets more room under the card
		const gap = event.pointerType === 'mouse' ? 12 : 44;
		const top = event.clientY - card.offsetHeight - gap;
		card.style.left = `${left}px`;
		card.style.top = `${top < 8 ? event.clientY + 18 : top}px`;
	};
	document.addEventListener('pointermove', show, { passive: true });
	document.addEventListener('pointerdown', show, { passive: true });
	document.addEventListener('scroll', hide, { passive: true });
	document.addEventListener('keydown', (event) => event.key === 'Escape' && hide());
}
