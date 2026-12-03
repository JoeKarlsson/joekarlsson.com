// How strongly script kept goes with IMDb rating inside each genre: a dot for the Spearman
// correlation and a line for its 95% bootstrap interval, against zero and the all-films value.
// genre-rating.json is computed from the bechdel-test repo's data/screen and data/films
// (genres with 60 or more films, 1,000 resamples).
import { readFileSync } from 'node:fs';

import { COLORS, MUTED, easeOut, label, layers, n, panel, prog } from './_chart.mjs';

const { all: ALL, genres: ROWS } = JSON.parse(
	readFileSync(new URL('./genre-rating.json', import.meta.url), 'utf8'),
);
const LO = -0.4;
const HI = 0.7;
const fmt = (v) => v.toFixed(2).replace('-', '−');

export const alt = `Dot chart: the correlation between how much of its script a film kept and its IMDb rating, by genre, with 95% intervals. All ${ALL.n.toLocaleString()} films: ${fmt(ALL.rho)}. ${ROWS.map((g) => `${g.genre} ${fmt(g.rho)} (${g.n} films, ${fmt(g.lo)} to ${fmt(g.hi)})`).join(', ')}. Biopics and history films are the only genres below zero, and their intervals cross it.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 100 : 130;
	const R = W - (phone ? 16 : 30);
	const top = phone ? 92 : 104;
	const rowH = phone ? 21 : 22;
	const bottom = top + ROWS.length * rowH;
	const x = (v) => L + ((v - LO) / (HI - LO)) * (R - L);

	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	f.text(
		phone ? 20 : 16,
		phone ? 18 : 20,
		phone ? 'Depends on the genre' : 'The link is stronger in some genres than others',
		{ font: 'display', size: phone ? 19 : 22, anchor: 'start', upper: true },
	);
	[-0.2, 0, 0.2, 0.4, 0.6].forEach((v) => {
		f.line(
			[
				[x(v), top - 6],
				[x(v), bottom],
			],
			{ color: v ? '#2c2c2c' : MUTED, width: v ? 1 : 1.5 },
		);
		f.text(x(v), bottom + 14, fmt(v), { size: 13, color: MUTED });
	});
	f.text(
		(L + R) / 2,
		bottom + 34,
		phone ? 'Script kept vs. rating' : 'Correlation of script kept with IMDb rating',
		{
			size: 13,
			color: MUTED,
		},
	);
	f.line(
		[
			[x(ALL.rho), top - 20],
			[x(ALL.rho), bottom],
		],
		{ color: COLORS.pink, width: 1.5 },
	);
	f.text(x(ALL.rho) + 6, top - 20, `All films ${fmt(ALL.rho)}`, {
		size: 13,
		anchor: 'start',
		color: COLORS.pink,
	});
	ROWS.forEach((g, i) => {
		const cy = top + i * rowH + rowH / 2;
		const below = g.rho < 0;
		f.text(L - 10, cy, g.genre, {
			size: 13,
			anchor: 'end',
			weight: below ? 700 : 400,
			color: below ? COLORS.paper : MUTED,
		});
	});

	layers(f, phone, (el) => {
		const out = [];
		ROWS.forEach((g, i) => {
			const cy = top + i * rowH + rowH / 2;
			const p = (t) => easeOut(prog(t, 0.4 + i * 0.06, 0.6));
			const color = g.rho < 0 ? COLORS.pink : COLORS.chalk;
			// The value goes after its interval, unless that would run off the frame
			const after = x(g.hi) + 40 <= W - 12;
			out.push(
				el(
					'rect',
					{ y: n(cy - 1), height: 2, fill: color, opacity: 0.6 },
					{
						x: (t) => n(x(g.rho) - (x(g.rho) - x(g.lo)) * p(t)),
						width: (t) => n((x(g.hi) - x(g.lo)) * p(t)),
					},
				),
				el('circle', { cx: n(x(g.rho)), cy: n(cy), r: 5, fill: color }, {}),
				// A label that won't fit right of its interval goes above the dot, clear of the "All films" line
				label(el, after ? x(g.hi) + 6 : x(g.rho), after ? cy : cy - 12, fmt(g.rho), {
					anchor: after ? 'start' : 'middle',
					size: 13,
					color: MUTED,
					anims: { opacity: (t) => (p(t) >= 1 ? 1 : 0) },
				}),
			);
		});
		return out.join('');
	});
}

const rows = ROWS.length;
export const desktop = {
	height: 104 + rows * 22 + 56,
	draw: (f) => chart(f, { W: 640, H: 104 + rows * 22 + 56, phone: false }),
};
export const phone = {
	height: 92 + rows * 21 + 52,
	draw: (f) => chart(f, { W: 360, H: 92 + rows * 21 + 52, phone: true }),
};
