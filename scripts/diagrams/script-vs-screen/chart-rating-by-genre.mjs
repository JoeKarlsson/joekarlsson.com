// How strongly script kept goes with IMDb rating inside each genre: a dot for the Spearman
// correlation and a line for its 95% bootstrap interval, against zero and the all-films value.
// genre-rating.json is computed from the bechdel-test repo's data/screen and data/films
// (genres with 60 or more films, 1,000 resamples).
import { readFileSync } from 'node:fs';

import {
	COLORS,
	MUTED,
	easeOut,
	footnote,
	footnoteHeight,
	label,
	layers,
	n,
	panel,
	prog,
} from './_chart.mjs';

const { all: ALL, genres: ROWS } = JSON.parse(
	readFileSync(new URL('./genre-rating.json', import.meta.url), 'utf8'),
);
const LO = -0.4;
const HI = 0.7;
const fmt = (v) => v.toFixed(2).replace('-', '−');
const NOTE = {
	desktop: [
		'Spearman correlation inside each genre with 60 or more films; lines are 95% intervals.',
		'Films count in each of their genres. Pink: no link (the interval crosses zero).',
	],
	phone: [
		'Spearman correlation in each genre with',
		'60+ films; lines are 95% intervals. Films',
		'count in each of their genres. Pink: no',
		'link (the interval crosses zero).',
	],
};
const clearOf = (at, lineX) => (at <= lineX + 4 && at + 34 >= lineX ? lineX + 5 : at);
const footHeight = (phone) => footnoteHeight(NOTE[phone ? 'phone' : 'desktop'], phone);

export const alt = `Dot chart: the correlation between how much of its script a film kept and its IMDb rating, by genre, with 95% intervals. All ${ALL.n.toLocaleString()} films: ${fmt(ALL.rho)}. ${ROWS.map((g) => `${g.genre} ${fmt(g.rho)} (${g.n} films, ${fmt(g.lo)} to ${fmt(g.hi)})`).join(', ')}. Most genres' intervals overlap the all-films value; dramas sit a little lower, and biopics and history films are the only genres below zero, with intervals that cross it.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 122 : 130;
	const R = W - (phone ? 40 : 30);
	const top = phone ? 92 : 104;
	const rowH = phone ? 21 : 22;
	const bottom = top + ROWS.length * rowH;
	const x = (v) => L + ((v - LO) / (HI - LO)) * (R - L);

	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	f.text(
		phone ? 20 : 16,
		phone ? 18 : 20,
		phone ? 'Weak in most genres' : 'A weak link in most genres, none in biopics and history',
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
		phone ? 'Correlation with rating' : 'Correlation of script kept with IMDb rating',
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
		{ color: COLORS.paper, width: 1.5 },
	);
	f.text(x(ALL.rho) + 6, top - 20, `All films ${fmt(ALL.rho)}`, {
		size: 13,
		anchor: 'start',
		color: COLORS.paper,
	});
	footnote(f, phone ? 20 : 16, bottom + 60, NOTE[phone ? 'phone' : 'desktop'], phone);
	ROWS.forEach((g, i) => {
		const cy = top + i * rowH + rowH / 2;
		const below = g.rho < 0;
		f.text(L - 10, cy, `${g.genre} (${g.n})`, {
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
				// a value label that would sit on the all-films line moves just past it
				label(el, clearOf(x(g.hi) + 6, x(ALL.rho)), cy, fmt(g.rho), {
					size: 13,
					anchor: 'start',
					color: MUTED,
					anims: { opacity: (t) => (p(t) >= 1 ? 1 : 0) },
				}),
			);
		});
		return out.join('');
	});
}

const rows = ROWS.length;
const DESKTOP_H = 104 + rows * 22 + 56 + footHeight(false);
const PHONE_H = 92 + rows * 21 + 52 + footHeight(true);
export const desktop = {
	height: DESKTOP_H,
	draw: (f) => chart(f, { W: 640, H: DESKTOP_H, phone: false }),
};
export const phone = {
	height: PHONE_H,
	draw: (f) => chart(f, { W: 360, H: PHONE_H, phone: true }),
};
