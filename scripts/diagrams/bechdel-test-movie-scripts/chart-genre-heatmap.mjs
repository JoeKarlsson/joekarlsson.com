// Pass rate by genre and IMDb rating, readers' verdicts. Brighter pink passes more. Cells with
// fewer than 10 films stay blank; each cell prints its film count under the rate. Reading across a row shows the drop inside a single genre.
import { DATA, MUTED, label, layers, n, panel, prog, title } from './_chart.mjs';

const ROWS = DATA.heatmap;
// Between 66% and 68% neither label color reaches 4.5:1 on this ramp
const dead = ROWS.flatMap((r) => r.cells).find((c) => c.pass >= 66 && c.pass <= 68);
if (dead) throw new Error(`a ${dead.pass}% cell has no label color with 4.5:1 contrast`);
const ink = (v) => (v >= 66 ? '#111' : '#fff');
const BANDS = ['Under 6', '6 to 7', '7 to 8', '8+'];
const shade = (v) => {
	// #3a3a3a at 25% pass (lighter than the panel, so the lowest cells still read), the site pink at 85%,
	// so every cell's label reaches 4.5:1 in white (up to 65%) or near-black (66% up)
	const t = Math.max(0, Math.min(1, (v - 25) / 60));
	const mix = (a, b) => Math.round(a + (b - a) * t);
	return `rgb(${mix(58, 255)},${mix(58, 79)},${mix(58, 216)})`;
};

export const alt = `Heatmap: share of films that pass the Bechdel test by bechdeltest.com readers' verdicts, by genre and IMDb rating. ${ROWS.map((r) => `${r.genre}: ${r.cells.map((c, i) => `${BANDS[i]} ${c.pass === null ? 'too few films' : `${c.pass}% of ${c.n}`}`).join(', ')}.`).join(' ')}`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Pass rate by genre, IMDb rating' : 'Pass rate by genre and IMDb rating');
	const L = phone ? 92 : 130;
	const R = W - (phone ? 16 : 40);
	const top = phone ? 100 : 100;
	const cw = (R - L) / BANDS.length;
	const ch = phone ? 40 : 42;
	BANDS.forEach((b, i) => f.text(L + cw * (i + 0.5), top - 14, b, { size: 13, color: MUTED }));
	ROWS.forEach((r, j) =>
		f.text(L - 10, top + ch * (j + 0.5), r.genre, { size: 14, anchor: 'end', weight: 700 }),
	);
	f.text(
		(L + R) / 2,
		top + ROWS.length * ch + 18,
		phone
			? 'Pass rate, then films. Blank: under 10'
			: "Films that pass (readers' verdicts), then how many films. Blank: under 10",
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
					label(el, x0 + (cw - 4) / 2, y0 + (ch - 4) / 2 - 7, `${c.pass}%`, {
						size: 13,
						color: ink(c.pass),
						anims: { opacity: shown },
					}),
					label(
						el,
						x0 + (cw - 4) / 2,
						y0 + (ch - 4) / 2 + 9,
						phone ? String(c.n) : `${c.n} films`,
						{
							size: 13,
							weight: 400,
							color: ink(c.pass),
							anims: { opacity: shown },
						},
					),
				);
			}),
		);
		return out.join('');
	});
}

const H_DESK = 100 + ROWS.length * 42 + 50;
const H_PHONE = 100 + ROWS.length * 40 + 50;
export const desktop = {
	height: H_DESK,
	draw: (f) => chart(f, { W: 640, H: H_DESK, phone: false }),
};
export const phone = {
	height: H_PHONE,
	draw: (f) => chart(f, { W: 360, H: H_PHONE, phone: true }),
};
