// Pass rate by genre and IMDb rating, readers' verdicts. Brighter pink passes more. Cells with
// fewer than 10 films stay blank. Reading across a row shows the drop inside a single genre.
import { COLORS, DATA, MUTED, label, layers, n, panel, prog, title } from './_chart.mjs';

const ROWS = DATA.heatmap;
const BANDS = ['Under 6', '6 to 7', '7 to 8', '8+'];
const shade = (v) => {
	// #2a2a2a at 25% pass, the site pink at 80%
	const t = Math.max(0, Math.min(1, (v - 25) / 55));
	const mix = (a, b) => Math.round(a + (b - a) * t);
	return `rgb(${mix(42, 255)},${mix(42, 79)},${mix(42, 216)})`;
};

const ALT_BANDS = ['under 6', '6 to 7', '7 to 8', '8 and up'];
const altRow = ({ genre, cells }) => {
	const first = cells.findIndex((c) => c.pass !== null);
	const shown = cells
		.slice(first)
		.map((c, i) =>
			c.pass === null
				? `too few at ${ALT_BANDS[first + i]}`
				: first
					? `${c.pass}% at ${ALT_BANDS[first + i]}`
					: `${c.pass}%`,
		);
	return `${genre}: ${shown.join(', ')}.`;
};
export const alt = `Heatmap of pass rates by genre and IMDb rating, by bechdeltest.com readers' verdicts. ${ROWS.map(altRow).join(' ')}`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Pass rate by genre, IMDb rating' : 'Pass rate by genre and IMDb rating');
	const L = phone ? 92 : 130;
	const R = W - (phone ? 16 : 40);
	const top = phone ? 100 : 100;
	const cw = (R - L) / BANDS.length;
	const ch = phone ? 30 : 32;
	BANDS.forEach((b, i) => f.text(L + cw * (i + 0.5), top - 14, b, { size: 13, color: MUTED }));
	ROWS.forEach((r, j) =>
		f.text(L - 10, top + ch * (j + 0.5), r.genre, { size: 14, anchor: 'end', weight: 700 }),
	);
	f.text(
		(L + R) / 2,
		top + ROWS.length * ch + 18,
		phone
			? "Readers' verdicts. Blank: under 10 films"
			: "Films that pass (readers' verdicts). Blank: fewer than 10 films",
		{ size: 13, color: MUTED },
	);
	layers(f, phone, (el) => {
		const out = [];
		ROWS.forEach((r, j) =>
			r.cells.forEach((c, i) => {
				const at = 0.3 + i * 0.25;
				const shown = (t) => n(prog(t, at, 0.4));
				const x0 = L + cw * i + 2;
				const y0 = top + ch * j + 2;
				if (c.pass === null) return;
				out.push(
					el(
						'rect',
						{ x: n(x0), y: n(y0), width: n(cw - 4), height: ch - 4, fill: shade(c.pass) },
						{ opacity: shown },
					),
					label(el, x0 + (cw - 4) / 2, y0 + (ch - 4) / 2, `${c.pass}%`, {
						size: 13,
						color: c.pass >= 55 ? '#111' : COLORS.paper,
						anims: { opacity: shown },
					}),
				);
			}),
		);
		return out.join('');
	});
}

const H_DESK = 100 + ROWS.length * 32 + 50;
const H_PHONE = 100 + ROWS.length * 30 + 50;
export const desktop = {
	height: H_DESK,
	draw: (f) => chart(f, { W: 640, H: H_DESK, phone: false }),
};
export const phone = {
	height: H_PHONE,
	draw: (f) => chart(f, { W: 360, H: H_PHONE, phone: true }),
};
