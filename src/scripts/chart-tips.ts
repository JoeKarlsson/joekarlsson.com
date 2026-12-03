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
 * Keyboard: each chart with tip groups gets a role="slider" laid over it, one tab stop (the SVG
 * stays role="img" with its alt text; a focusable image keeps screen readers out of focus mode).
 * Focusing it shows the first mark's card; the arrow keys step through the marks left to right
 * (Right and Up step forward, as a slider does; Home and End jump to the ends, Page Up and Page
 * Down ten at a time), Escape closes the card. The slider's aria-valuetext carries the card, so
 * a screen reader reads each step natively.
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

/** Which minute of a strip row the pointer is over, and the language heard most in it. */
export function minuteAt(m: Mark, px: number): { index: number; name: string } | null {
	if (!m.minutes || !m.langs || m.kind !== 'rect' || !m.w) return null;
	const index = Math.min(
		m.minutes.length - 1,
		Math.max(0, Math.floor(((px - m.x) / m.w) * m.minutes.length)),
	);
	return { index, name: m.langs.get(m.minutes[index]) ?? 'no speech' };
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

/** A row of the card: a small pink bar scaled within the card, or a line of text. */
export type Row =
	{ kind: 'bar'; label: string; value: string; frac: number } | { kind: 'text'; text: string };

export interface Card {
	title: string;
	meta: string;
	big?: { value: string; label: string };
	rows: Row[];
}

const MINUTES = /^(.+?):? (\d+(?:\.\d+)?) min$/; // "German 24.2 min", "Patton: 5.5 min"
const SHARE = /^(.+) \((.+), (\d+)%\)$/; // "Anatomy of a Fall (French, 61%)"
const BIG = /^(<?\d[\d.,]*%?(?: min)?)(?: (.*))?$/; // "53.3% not in English", "3 mostly ...", "9 min"

/**
 * A record read into the card: title, meta (the year field), the first line as the big number
 * when it starts with one, then rows. Minute lines become bars scaled to the card's largest;
 * "title (language, n%)" lines become bars of n%. Anything else stays text, so a record like
 * the script-vs-screen chart's "title|year|rating|kept" still reads (through tipLines).
 */
export function cardModel(tip: string[]): Card {
	const [title = '', meta = ''] = tip;
	const lines = tipLines(tip);
	const big = lines[0]?.match(BIG);
	const rest = big ? lines.slice(1) : lines;
	const minutes = rest.map((l) => l.match(MINUTES));
	const most = Math.max(0, ...minutes.map((m) => (m ? Number(m[2]) : 0)));
	const rows = rest.map((line, k): Row => {
		const m = minutes[k];
		if (m)
			return {
				kind: 'bar',
				label: m[1],
				value: `${m[2]} min`,
				frac: most ? Number(m[2]) / most : 0,
			};
		const s = line.match(SHARE);
		if (s) return { kind: 'bar', label: s[1], value: `${s[2]} ${s[3]}%`, frac: Number(s[3]) / 100 };
		return { kind: 'text', text: line };
	});
	return { title, meta, big: big ? { value: big[1], label: big[2] ?? '' } : undefined, rows };
}

const PINK = '#ff4fd8';
const MUTED = '#a3a3a3';
const DISPLAY = 'var(--font-anton, Anton), Impact, sans-serif';
const SANS = "var(--font-hanken-grotesk, 'Hanken Grotesk'), Arial, sans-serif";
// The diagrams' torn black scrap (Joe's pick A, DECISIONS 2026-11-30)
const TORN =
	'polygon(0 3%,6% 0,22% 2%,41% 0,63% 3%,82% 0,100% 2%,99% 30%,100% 58%,98% 86%,100% 100%,78% 98%,55% 100%,31% 97%,9% 100%,0 97%,2% 64%,0 33%)';

function el<K extends keyof HTMLElementTagNameMap>(
	tag: K,
	style: Partial<CSSStyleDeclaration>,
	text?: string,
): HTMLElementTagNameMap[K] {
	const node = document.createElement(tag);
	Object.assign(node.style, style);
	if (text !== undefined) node.textContent = text;
	return node;
}

/** The miniature of a film's strip, the minute under the pointer outlined. */
function miniStrip(minutes: string, here: number): HTMLElement {
	const strip = el('div', {
		display: 'flex',
		height: '10px',
		width: '100%',
		gap: '0',
		margin: '8px 0 4px',
	});
	[...minutes].forEach((c, i) => {
		const cell = el('i', {
			flex: '1',
			background: c === '.' ? 'transparent' : c === 'e' ? '#3a3a3a' : PINK,
		});
		if (i === here)
			Object.assign(cell.style, {
				outline: '2px solid #ededed',
				outlineOffset: '1px',
				position: 'relative',
				zIndex: '1',
			});
		strip.append(cell);
	});
	return strip;
}

/** The card's content, built as nodes so a title is never parsed as HTML. */
function buildCard(
	model: Card,
	strip: { minutes: string; here: number; name: string } | null,
): Node[] {
	const out: Node[] = [
		el(
			'div',
			{
				font: `400 20px/1.05 ${DISPLAY}`,
				textTransform: 'uppercase',
				letterSpacing: '.4px',
				color: PINK,
			},
			model.title,
		),
	];
	if (model.meta)
		out.push(
			el(
				'div',
				{
					color: MUTED,
					fontSize: '12px',
					fontWeight: '600',
					letterSpacing: '.06em',
					textTransform: 'uppercase',
				},
				model.meta,
			),
		);
	if (model.big) {
		const big = el(
			'div',
			{ font: `400 30px/1 ${DISPLAY}`, color: '#ededed', marginTop: '8px' },
			model.big.value,
		);
		if (model.big.label)
			big.append(
				el('small', { font: `600 13px ${SANS}`, color: MUTED, marginLeft: '6px' }, model.big.label),
			);
		out.push(big);
	}
	if (strip) {
		out.push(miniStrip(strip.minutes, strip.here));
		const line = el(
			'div',
			{ fontSize: '13px', color: '#ece6da', marginTop: '6px' },
			`Minute ${strip.here + 1}: `,
		);
		line.append(el('em', { color: PINK, fontStyle: 'normal', fontWeight: '800' }, strip.name));
		out.push(line);
	}
	const bars = model.rows.filter((r) => r.kind === 'bar');
	if (bars.length) {
		// Label and value on one line, the bar under them across the card's full width: a long title
		// in a label column would squeeze every bar to the same short length (Joe, 2026-11-30)
		const grid = el('div', {
			display: 'grid',
			gridTemplateColumns: '1fr auto',
			gap: '2px 8px',
			alignItems: 'baseline',
			fontSize: '13px',
			marginTop: '8px',
		});
		for (const r of bars) {
			if (r.kind !== 'bar') continue;
			const track = el('span', {
				gridColumn: '1 / -1',
				display: 'block',
				height: '7px',
				background: '#2a2a2a',
				marginBottom: '4px',
			});
			track.append(
				el('b', {
					display: 'block',
					height: '100%',
					background: PINK,
					width: `${Math.max(2, Math.round(r.frac * 100))}%`,
				}),
			);
			grid.append(
				el('span', { color: '#ededed' }, r.label),
				el('span', { color: MUTED, fontVariantNumeric: 'tabular-nums' }, r.value),
				track,
			);
		}
		out.push(grid);
	}
	for (const r of model.rows)
		if (r.kind === 'text')
			out.push(el('div', { fontSize: '13px', marginTop: '6px', color: '#ededed' }, r.text));
	return out;
}

/** The card: an outer piece that tilts and casts the hard pink shadow, around the torn scrap. */
function cardElement(): { card: HTMLDivElement; body: HTMLDivElement } {
	const card = document.createElement('div');
	card.className = 'chart-tip';
	Object.assign(card.style, {
		position: 'fixed',
		zIndex: '1000',
		pointerEvents: 'none',
		display: 'none',
		width: 'min(290px, calc(100vw - 16px))',
		left: '0',
		top: '0',
		transform: 'rotate(-1deg)',
		filter: `drop-shadow(4px 4px 0 ${PINK})`,
	});
	const body = el('div', {
		background: '#111111',
		color: '#ededed',
		padding: '12px 14px',
		clipPath: TORN,
		font: `13px/1.35 ${SANS}`,
	});
	card.append(body);
	document.body.append(card);
	return { card, body };
}

const num = (el: Element, attr: string) => Number(el.getAttribute(attr) ?? 0);

const TIP_GROUPS = 'g[data-tips], g[data-tips-from]';

/**
 * Where an enlarged copy of a diagram came from. The lightbox (ImageLightbox.astro) clones the
 * SVG out of its figure; a phone copy's records live in the figure's desktop SVG, so the clone
 * needs the way back.
 */
export const sourceFigure = new WeakMap<SVGSVGElement, Element>();

/**
 * A tip group's records, language names and per-mark minutes. A phone layout's group carries
 * only data-tips-from: its records are the desktop copy's group at the same position in the
 * same figure, mark for mark (repeating them cost the wall's page 100 KB).
 */
function recordsFor(svg: SVGSVGElement, group: SVGGElement, index: number) {
	let from: SVGGElement | null = group;
	if (group.dataset.tips === undefined) {
		const figure = svg.closest('figure.diagram') ?? sourceFigure.get(svg);
		const wide = figure?.querySelector<SVGSVGElement>('.diagram-wide svg');
		from = wide ? (wide.querySelectorAll<SVGGElement>(TIP_GROUPS)[index] ?? null) : null;
	}
	const marks = from ? [...from.querySelectorAll('circle, rect, line')] : [];
	return {
		records: (from?.dataset.tips ?? '').split('\n'),
		langs: from?.dataset.langs
			? new Map(from.dataset.langs.split(';').map((pair) => pair.split('=') as [string, string]))
			: undefined,
		minutes: (i: number) => marks[i]?.getAttribute('data-minutes') ?? undefined,
	};
}

/** Every tip group's marks in an SVG, read once per SVG (a lightbox copy is a new SVG). */
const marksOf = new WeakMap<SVGSVGElement, Mark[]>();
export function chartMarks(svg: SVGSVGElement): Mark[] {
	let found = marksOf.get(svg);
	if (!found) {
		found = [...svg.querySelectorAll<SVGGElement>(TIP_GROUPS)].flatMap((group, g) => {
			const { records, langs, minutes } = recordsFor(svg, group, g);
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
					minutes: el.getAttribute('data-minutes') ?? minutes(i),
					langs,
				};
			});
		});
		marksOf.set(svg, found);
	}
	return found;
}

/** Where the keyboard rings a mark: a dot's centre, a rect's middle, a line's midpoint. */
export function markSpot(m: Mark): [number, number] {
	if (m.kind === 'point') return [m.x, m.y];
	if (m.kind === 'rect') return [m.x + m.w / 2, m.y + m.h / 2];
	return [(m.x + m.w) / 2, (m.y + m.h) / 2];
}

/** The card's text as one line, for the slider's aria-valuetext. */
export function spoken(tip: string[]): string {
	const [title = '', meta = ''] = tip;
	return [meta ? `${title} (${meta})` : title, ...tipLines(tip)].join('. ');
}

/** Where a key moves the keyboard's mark from `index` among `count`; null for other keys. */
export function steppedIndex(key: string, index: number, count: number): number | null {
	const step: Record<string, number> = {
		ArrowRight: 1,
		ArrowUp: 1,
		ArrowLeft: -1,
		ArrowDown: -1,
		PageUp: 10,
		PageDown: -10,
	};
	if (key === 'Home') return 0;
	if (key === 'End') return count - 1;
	if (!(key in step)) return null;
	return Math.min(count - 1, Math.max(0, index + step[key]));
}

/** A slider's name: the one its chart gives (data-slider-name), else what the alt text's first
 * sentence says the chart shows, so two charts on a page don't share one. "Scatter chart of 2,312
 * films: Metascore across, ..." gives "Scatter chart of 2,312 films"; "Dot chart: the correlation
 * between X and Y, by genre." gives "The correlation between X and Y", since "Dot chart" alone
 * names nothing. */
export function sliderName(alt: string, given?: string | null): string {
	if (given?.trim()) return given.trim();
	const sentence = (alt.split('. ')[0] ?? '').trim();
	const colon = sentence.indexOf(': ');
	const head = colon < 0 ? sentence : sentence.slice(0, colon);
	const what =
		colon >= 0 && head.split(' ').length < 3 ? sentence.slice(colon + 2).split(', ')[0] : head;
	const name = what.trim();
	return name ? name[0].toUpperCase() + name.slice(1) : 'Chart';
}

/** A chart's marks in keyboard order, skipping any without a record: the order its records are
 * written in when a tip group says so (data-key-order="records": rows, years), otherwise left to
 * right, then top to bottom (a scatter). Position alone fails rows: a strip's middle sorts by
 * its length, and a jittered dot by its jitter. */
const keyOrderOf = new WeakMap<SVGSVGElement, Mark[]>();
export function keyOrder(svg: SVGSVGElement): Mark[] {
	let found = keyOrderOf.get(svg);
	if (!found) {
		const marks = chartMarks(svg).filter((m) => m.tip[0]);
		found = svg.querySelector('g[data-key-order="records"]')
			? marks
			: marks
					.map((m) => ({ m, spot: markSpot(m) }))
					.sort((a, b) => a.spot[0] - b.spot[0] || a.spot[1] - b.spot[1])
					.map(({ m }) => m);
		keyOrderOf.set(svg, found);
	}
	return found;
}

/** The slider laid over a chart, and the chart a slider stands for. */
const sliderOf = new WeakMap<SVGSVGElement, HTMLDivElement>();
const chartOf = new WeakMap<Element, SVGSVGElement>();

/** Give a chart with hover cards its slider: built here, so no script means no dead tab stop. */
function addSlider(svg: SVGSVGElement): void {
	const host = svg.parentElement;
	if (sliderOf.has(svg) || !host) return;
	const order = keyOrder(svg);
	// A copy cut off from its figure has no records to step through
	if (!order[0]) return;
	if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
	const slider = document.createElement('div');
	slider.className = 'chart-slider';
	slider.tabIndex = 0;
	slider.setAttribute('role', 'slider');
	slider.setAttribute(
		'aria-label',
		sliderName(
			svg.getAttribute('aria-label') ?? '',
			svg.querySelector('g[data-slider-name]')?.getAttribute('data-slider-name'),
		),
	);
	slider.setAttribute('aria-valuemin', '1');
	slider.setAttribute('aria-valuemax', String(order.length));
	slider.setAttribute('aria-valuenow', '1');
	slider.setAttribute('aria-valuetext', spoken(order[0].tip));
	// Over the chart, so the focus ring outlines it; clicks and taps still reach the chart
	Object.assign(slider.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
	svg.after(slider);
	sliderOf.set(svg, slider);
	chartOf.set(slider, svg);
}

function addSliders(root: ParentNode): void {
	const svgs = new Set<SVGSVGElement>();
	for (const group of root.querySelectorAll(TIP_GROUPS)) {
		const svg = group.closest('svg');
		if (svg) svgs.add(svg);
	}
	svgs.forEach(addSlider);
}

const LENS_H = 22; // px: the scrubbing lens's height
const LENS_BELOW = 8; // px: a strip row shorter than this on screen gets the lens

/**
 * Where the scrubbing lens goes for a strip row drawn `row` (screen px): over the row's middle,
 * as wide as the row, or nothing when the row is already big enough to read. Near the bottom
 * of the viewport it sits just above the row instead.
 */
export function lensPlacement(
	row: { left: number; top: number; width: number; height: number },
	viewportHeight: number,
): { left: number; top: number; width: number } | null {
	if (row.height >= LENS_BELOW) return null;
	let top = row.top + row.height / 2 - LENS_H / 2;
	if (top + LENS_H > viewportHeight - 4) top = row.top - LENS_H - 4;
	return { left: row.left, top: Math.max(4, top), width: row.width };
}

/** The lens's content: the whole strip, tall, 10-minute ticks, the minute under the pointer outlined. */
function lensCells(lens: HTMLDivElement, minutes: string, here: number): void {
	const cells = [...minutes].map((c, i) => {
		const cell = el('i', {
			flex: '1',
			background: c === '.' ? '#000000' : c === 'e' ? '#5a5a5a' : PINK,
			borderLeft: i % 10 === 0 && i ? '1px solid #000000' : '',
		});
		if (i === here)
			Object.assign(cell.style, {
				outline: '2px solid #ededed',
				outlineOffset: '1px',
				position: 'relative',
				zIndex: '1',
			});
		return cell;
	});
	lens.replaceChildren(...cells);
}

function lensElement(): HTMLDivElement {
	const lens = el('div', {
		position: 'fixed',
		left: '0',
		top: '0',
		zIndex: '999',
		pointerEvents: 'none',
		display: 'none',
		height: `${LENS_H}px`,
		background: '#000000',
		outline: '1px solid #ece6da',
	});
	lens.className = 'chart-lens';
	return lens;
}

/** A rect mark's box on screen, through the SVG's screen matrix. */
function rowOnScreen(
	m: Mark,
	matrix: DOMMatrix,
): { left: number; top: number; width: number; height: number } {
	const a = new DOMPoint(m.x, m.y).matrixTransform(matrix);
	const b = new DOMPoint(m.x + m.w, m.y + m.h).matrixTransform(matrix);
	return { left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y };
}

export function initChartTips(): void {
	// A later diagram is an <img> until lazy-diagrams.ts inlines it, so any diagram counts
	if (!document.querySelector('figure.diagram')) return;
	const { card, body } = cardElement();
	addSliders(document);
	// Lazy diagrams arrive later, and the lightbox (ImageLightbox.astro) shows a fresh copy of a
	// chart: give each its slider too
	new MutationObserver((records) => {
		for (const record of records)
			for (const node of record.addedNodes) if (node instanceof Element) addSliders(node);
	}).observe(document.body, { childList: true, subtree: true });
	// The mark the keyboard is on, per chart (a lightbox copy is a new chart and starts over)
	const keyIndex = new WeakMap<SVGSVGElement, number>();
	const ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
	ring.setAttribute('r', '6');
	ring.setAttribute('fill', 'none');
	ring.setAttribute('stroke', '#ff4fd8');
	ring.setAttribute('stroke-width', '2.5');
	ring.setAttribute('pointer-events', 'none');

	const lens = lensElement();
	const hide = () => {
		card.style.display = 'none';
		lens.style.display = 'none';
		ring.remove();
	};
	/**
	 * Ring `point` on `mark` and put its card near (clientX, clientY); `gap` is the room left
	 * above it. `scrubX` is the pointer's x in SVG units, for a strip row's minute (null from
	 * the keyboard, which steps whole marks).
	 */
	const showAt = (
		svg: SVGSVGElement,
		matrix: DOMMatrix,
		mark: Mark,
		point: [number, number],
		scrubX: number | null,
		clientX: number,
		clientY: number,
		gap: number,
	) => {
		ring.setAttribute('cx', String(point[0]));
		ring.setAttribute('cy', String(point[1]));
		if (ring.ownerSVGElement !== svg) svg.append(ring);
		// An open <dialog> (the lightbox) sits in the top layer, above any z-index: the card
		// has to live inside it to show
		const host = svg.closest('dialog') ?? document.body;
		if (card.parentElement !== host) host.append(card);
		const minute = scrubX === null ? null : minuteAt(mark, scrubX);
		body.replaceChildren(
			...buildCard(
				cardModel(mark.tip),
				minute && mark.minutes
					? { minutes: mark.minutes, here: minute.index, name: minute.name }
					: null,
			),
		);
		card.style.display = 'block';
		// A strip too thin to scrub gets a tall copy laid over it (the wall of strips)
		const place = minute && mark.minutes && mark.kind === 'rect' ? rowOnScreen(mark, matrix) : null;
		const spot = place && lensPlacement(place, window.innerHeight);
		if (spot && mark.minutes && minute) {
			if (lens.parentElement !== host) host.append(lens);
			lensCells(lens, mark.minutes, minute.index);
			Object.assign(lens.style, {
				display: 'flex',
				// Moved with transform, not left/top, which Chrome counts as layout shift
				transform: `translate(${spot.left}px, ${spot.top}px)`,
				width: `${spot.width}px`,
			});
		} else lens.style.display = 'none';
		const left = Math.min(clientX + 14, window.innerWidth - card.offsetWidth - 8);
		const top = clientY - card.offsetHeight - gap;
		// Moved with transform, not left/top, which Chrome counts as layout shift on every move
		card.style.transform = `translate(${left}px, ${top < 8 ? clientY + 18 : top}px) rotate(-1deg)`;
	};
	/** The chart's keyboard mark, carded at its place on screen; the slider reports it. */
	const showKeyMark = (svg: SVGSVGElement) => {
		const matrix = svg.getScreenCTM();
		const index = keyIndex.get(svg) ?? 0;
		const mark = keyOrder(svg)[index];
		if (!matrix || !mark) return;
		// A chart still drawing itself in jumps to its finished frame (the still layer reduced motion
		// shows), so the first card doesn't sit on an empty chart
		for (const live of svg.querySelectorAll<SVGElement>('.anim-live')) live.style.display = 'none';
		for (const still of svg.querySelectorAll<SVGElement>('.anim-still'))
			still.style.display = 'inline';
		const point = markSpot(mark);
		let at = new DOMPoint(point[0], point[1]).matrixTransform(matrix);
		// The arrow keys don't scroll the page, so a mark off screen (the wall is taller than a
		// laptop window) is brought to the middle of it
		if (at.y < 0 || at.y > window.innerHeight) {
			window.scrollBy({ top: at.y - window.innerHeight / 2, behavior: 'instant' });
			at = new DOMPoint(point[0], point[1]).matrixTransform(svg.getScreenCTM() ?? matrix);
		}
		showAt(svg, svg.getScreenCTM() ?? matrix, mark, point, null, at.x, at.y, 12);
		// A ring belongs on a dot: a row's, column's or cell's middle is no value, so the card alone names it
		if (mark.kind !== 'point') ring.remove();
		const slider = sliderOf.get(svg);
		slider?.setAttribute('aria-valuenow', String(index + 1));
		slider?.setAttribute('aria-valuetext', spoken(mark.tip));
	};
	const focusedChart = (): SVGSVGElement | null =>
		(document.activeElement && chartOf.get(document.activeElement)) ?? null;
	const show = (event: PointerEvent) => {
		const svg = (event.target as Element | null)?.closest?.('svg');
		const matrix = svg?.getScreenCTM();
		if (!svg || !matrix || !svg.querySelector(TIP_GROUPS)) return hide();
		const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
		let best: Mark | null = null;
		let bestPoint: [number, number] = [0, 0];
		let bestDistance = REACH * REACH;
		for (const mark of chartMarks(svg)) {
			const [nx, ny] = nearestPoint(mark, at.x, at.y);
			const distance = (nx - at.x) ** 2 + (ny - at.y) ** 2;
			if (distance < bestDistance) {
				bestDistance = distance;
				best = mark;
				bestPoint = [nx, ny];
			}
		}
		// A mark whose record can't be found (a copy cut off from its figure) gets no card rather than a broken one
		if (!best || !best.tip[0]) return hide();
		if (event.type === 'pointerdown' && event.pointerType !== 'mouse')
			lastDotTap = performance.now();
		// A thumb covers more than a cursor, so a touch gets more room under the card
		const gap = event.pointerType === 'mouse' ? 12 : 44;
		showAt(svg, matrix, best, bestPoint, at.x, event.clientX, event.clientY, gap);
	};
	document.addEventListener('pointermove', show, { passive: true });
	document.addEventListener('pointerdown', show, { passive: true });
	// Scrolling moves a pointer's mark out from under it, but a focused chart's card follows its mark
	document.addEventListener(
		'scroll',
		() => {
			const svg = focusedChart();
			if (svg && card.style.display === 'block') showKeyMark(svg);
			else hide();
		},
		{ passive: true },
	);
	document.addEventListener('focusin', (event) => {
		const svg = event.target instanceof Element ? chartOf.get(event.target) : undefined;
		if (svg && (event.target as Element).matches(':focus-visible')) showKeyMark(svg);
	});
	document.addEventListener('focusout', (event) => {
		if (event.target instanceof Element && chartOf.has(event.target)) hide();
	});
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') {
			// The first Escape on a chart's open card closes only the card, not the lightbox
			if (focusedChart() && card.style.display === 'block') event.preventDefault();
			return hide();
		}
		const svg = focusedChart();
		if (!svg || event.altKey || event.ctrlKey || event.metaKey) return;
		const next = steppedIndex(event.key, keyIndex.get(svg) ?? 0, keyOrder(svg).length);
		if (next === null) return;
		// The arrow keys would otherwise scroll the page
		event.preventDefault();
		keyIndex.set(svg, next);
		showKeyMark(svg);
	});
}
