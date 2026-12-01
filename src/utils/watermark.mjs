// Joe's JK mark, drawn into each of his diagrams and charts so a screenshot, a crop
// or a saved copy still says whose it is (DECISIONS 2026-11-24: the off-register logo
// at 40%, inside the frame). scripts/watermark-diagrams.mjs picks each diagram's
// clear spot and writes this group into its SVG file. Paths only, no filter and no
// ids, so two diagrams on one page can't collide.

// brand/logo/svg/off-register/jk-for-dark.svg, without its wobble filter
const JK_PATH =
	'M26.59 100.91 Q19.83 100.91 14.26 98.3 Q8.69 95.68 5.43 90.54 Q2.16 85.4 2.16 77.9 L2.16 52.84 L21.93 52.84 L21.93 76.7 Q21.93 79.32 22.98 80.91 Q24.03 82.5 26.36 82.5 Q30.85 82.5 30.85 76.99 L30.85 0 L51.02 0 L51.02 75 Q51.02 82.95 47.9 88.78 Q44.77 94.6 39.26 97.76 Q33.75 100.91 26.59 100.91 Z M58.69 100 L58.69 0 L78.47 0 L78.47 40.06 L87.78 0 L107.9 0 L96.7 45.8 L110.23 100 L89.49 100 L78.58 51.59 L78.58 100 Z';
/** The mark's own size in path units, outline included. */
export const MARK_WIDTH = 116;
export const MARK_HEIGHT = 106;

const round = (n) => Math.round(n * 100) / 100;

/** The mark as an SVG group, its top-left corner at (x, y), `width` user units wide. */
export function jkMark(x, y, width) {
	const scale = Math.round((width / MARK_WIDTH) * 1000) / 1000;
	return (
		`<g class="jk-mark" opacity="0.4" aria-hidden="true" transform="translate(${round(x)} ${round(y)}) scale(${scale})">` +
		`<path d="${JK_PATH}" fill="#ff4fd8"/>` +
		`<path d="${JK_PATH}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" transform="translate(-5.6 -4.5)"/>` +
		`</g>`
	);
}

/**
 * Where the mark goes, given a function per mark size (largest first) that measures its candidate
 * spots. Each size is measured only when an earlier step needs it: measuring is the slow part.
 * A spot is { order, busy, near, inside }: `busy` is the share of off-background pixels in the
 * mark's box plus a margin around it, `near` how many of those sit in the margin, `inside` how
 * many sit under the mark itself. Lists are in corner-preference order.
 *
 * 1. A clear spot: nothing under the mark and nothing in its margin. Under 1% was the old bar,
 *    and a single scatter dot is under 1% of the box, so the mark landed on data.
 * 2. A tight spot: nothing under the mark, though its margin touches something. In a dense
 *    chart the only empty room is a thin strip, such as between a frame and the top gridline,
 *    where the margin always reaches the frame; the largest size that fits there, with the
 *    least crowding around it, beats sitting on the data.
 * 3. Nearly clear under the mark and its margin (the old bar).
 * 4. The least busy full-size spot, which may cover data.
 * `note` says which fallback was used, so the run can list the file for a look.
 */
export function pickSpot(sizes) {
	const lists = [];
	const all = () => sizes.map((measure, i) => (lists[i] ??= measure()));
	for (const [i, measure] of sizes.entries()) {
		const spots = (lists[i] ??= measure());
		const clear = spots.find((s) => s.inside === 0 && s.near === 0);
		if (clear) return { spot: clear, note: null };
	}
	for (const spots of all()) {
		const empty = spots.filter((s) => s.inside === 0);
		if (empty.length)
			return {
				spot: empty.reduce((a, b) => (b.near < a.near ? b : a)),
				note: 'tight spot; the mark sits close to something',
			};
	}
	for (const spots of all()) {
		const nearly = spots.find((s) => s.busy < 0.01);
		if (nearly)
			return { spot: nearly, note: 'no empty margin; the mark may sit close to something' };
	}
	const least = [...all()[0]].sort((a, b) => a.busy - b.busy)[0];
	return { spot: least, note: `busy ${least.busy.toFixed(2)}; the mark covers part of the figure` };
}
