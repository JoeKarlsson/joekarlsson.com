// Every film as a dot: how much of its script was said on screen (across) against its IMDb
// rating (up), so the rating reads as the outcome. The dots are drawn once, outside the motion
// layers (2,112 of them twice would double the page); the build-in is a cover that wipes off
// left to right, then the pink median rating of each band of script kept lands, over a pink
// box spanning the middle half of that band's ratings, so the steps don't look like the whole story.
import { readFileSync } from 'node:fs';

import {
	COLORS,
	DATA,
	MUTED,
	easeOut,
	escapeXml,
	film,
	footnote,
	footnoteHeight,
	label,
	layers,
	n,
	panel,
	pct,
	prog,
	yAxisLabel,
} from './_chart.mjs';

// Spearman's rho for all films, from the same export as the genre chart
const { rho: RHO } = JSON.parse(
	readFileSync(new URL('./genre-rating.json', import.meta.url), 'utf8'),
).all;
const LO = 2;
const HI = 9.5;
// Films named on the chart: [title, dx, dy, anchor] for the label's offset from its dot
const NAMED = {
	desktop: [
		['Battlefield Earth', 8, 0, 'start'],
		['Inspector Gadget', 8, 0, 'start'],
		['Bridesmaids', 8, -12, 'start'],
		['Interstellar', 8, -6, 'start'],
		['Apocalypse Now', 8, 8, 'start'],
		['The Princess Bride', -8, -10, 'end'],
		['The Dark Knight', -8, 0, 'end'],
		['The Shawshank Redemption', -8, -4, 'end'],
	],
	phone: [
		['Battlefield Earth', 8, 0, 'start'],
		['Interstellar', 8, -6, 'start'],
		['The Princess Bride', -8, -10, 'end'],
	],
};
// Interstellar's script online is Jonathan Nolan's 2008 draft, rewritten before the shoot
const SHOWN_AS = { Interstellar: 'Interstellar (2008 draft)' };
// Bands of script kept, as in the post's odds table; each gets its median rating
const KEPT_BANDS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const quantile = (values, q) => {
	const sorted = [...values].sort((a, b) => a - b);
	const at = (sorted.length - 1) * q;
	const lo = Math.floor(at);
	return sorted[lo] + (sorted[Math.ceil(at)] - sorted[lo]) * (at - lo);
};
const RATING_BY_KEPT = KEPT_BANDS.slice(0, -1).map((lo, i) => {
	const hi = KEPT_BANDS[i + 1];
	const ratings = DATA.films
		.filter(([, , , kept]) => kept >= lo && (hi === 1 ? kept <= 1 : kept < hi))
		.map(([, , rating]) => rating);
	return {
		lo,
		hi,
		n: ratings.length,
		rating: quantile(ratings, 0.5),
		q1: quantile(ratings, 0.25),
		q3: quantile(ratings, 0.75),
	};
});
// IMDb ratings come in tenths, which stacks the dots in rows; a fixed spread within the
// tenth breaks them up without moving any film out of its rating
const spread = (i) => (((i * 2654435761) >>> 0) / 4294967296 - 0.5) * 0.09;

const band = ({ lo, hi }) =>
	lo === 0 ? `under ${pct(hi)}` : hi === 1 ? `${pct(lo)} or more` : `${pct(lo)} to ${pct(hi)}`;
// Share of the spread in ratings that script kept accounts for: Spearman's rho, squared
const EXPLAINED = `about ${Math.round(RHO ** 2 * 100)}%`;
const spans = RATING_BY_KEPT.map((b) => b.q3 - b.q1);
const SPAN = `${Math.min(...spans).toFixed(1)} to ${Math.max(...spans).toFixed(1)}`;
const exception = (title, note = '') => {
	const [, , rating, kept] = film(title);
	return `${title} kept ${pct(kept)}${note} and is rated ${rating.toFixed(1)}`;
};
const [first, ...middle] = RATING_BY_KEPT.slice(0, -1);
const last = RATING_BY_KEPT.at(-1);
export const alt = `Scatter chart of ${DATA.films.length.toLocaleString()} films: the share of the script's dialogue said word for word on screen, against IMDb rating, one dot per film. The dots form a wide cloud that tilts up a little. The median rating rises from ${first.rating.toFixed(1)} for films that kept ${band(first)} of their script (${first.n} films) to ${last.rating.toFixed(1)} for films that kept ${band(last)} (${last.n} films), with ${middle
	.map((b) => `${b.rating.toFixed(1)} for ${band(b)}`)
	.join(', ')
	.replace(
		/, ([^,]*)$/,
		' and $1',
	)}, but the middle half of every group spans ${SPAN} points of rating, and script kept explains ${EXPLAINED} of the spread in ratings. Big exceptions both ways: ${exception('Interstellar', ' of an early 2008 draft')}, ${exception('Battlefield Earth')}, and ${exception('The Princess Bride')}.`;

const NOTE = {
	desktop: [
		'Each dot is a film. Pink: the median rating in each 20% band, shaded over the middle half.',
		`Film counts along the top. Script kept explains ${EXPLAINED} of the spread in ratings.`,
	],
	phone: [
		'Each dot is a film. Pink: median rating in',
		'each band, shaded over the middle half;',
		'film counts on top. Script kept explains',
		`${EXPLAINED} of the spread in ratings.`,
	],
};
const footHeight = (phone) => footnoteHeight(NOTE[phone ? 'phone' : 'desktop'], phone, 18);

function chart(f, { W, H, phone }) {
	const L = phone ? 64 : 78;
	const R = W - (phone ? 26 : 30);
	const top = phone ? 100 : 104;
	const bottom = H - 48 - footHeight(phone);
	const x = (kept) => L + kept * (R - L);
	const y = (rating) => bottom - ((rating - LO) / (HI - LO)) * (bottom - top);

	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	f.text(
		phone ? 20 : 16,
		phone ? 18 : 20,
		phone ? 'Kept more, rated a bit higher' : 'Movies that kept more script rated a bit higher',
		{
			font: 'display',
			size: phone ? 19 : 22,
			anchor: 'start',
			upper: true,
		},
	);
	[3, 4, 5, 6, 7, 8, 9].forEach((rating) => {
		f.line(
			[
				[L, y(rating)],
				[R, y(rating)],
			],
			{ color: '#2c2c2c', width: 1 },
		);
		f.text(L - 8, y(rating), String(rating), { size: 13, color: MUTED, anchor: 'end' });
	});
	f.line(
		[
			[L, bottom],
			[R, bottom],
		],
		{ color: MUTED, width: 1.5 },
	);
	KEPT_BANDS.forEach((v) => f.text(x(v), bottom + 16, pct(v), { size: 13, color: MUTED }));
	f.text((L + R) / 2, bottom + 34, 'Script kept word for word (%)', { size: 13, color: MUTED });
	RATING_BY_KEPT.forEach((b) =>
		f.text((x(b.lo) + x(b.hi)) / 2, top - 22, phone ? String(b.n) : `${b.n} films`, {
			size: 13,
			color: MUTED,
		}),
	);
	footnote(f, phone ? 20 : 16, bottom + 54, NOTE[phone ? 'phone' : 'desktop'], phone);
	f.raw(yAxisLabel(phone ? 20 : 24, (top + bottom) / 2, 'IMDb rating (out of 10)'), 'groups');

	// The dots, still, under everything that moves. data-tips feeds the hover card
	// (src/scripts/chart-tips.ts): one "title|year|rating|kept" line per dot, in order
	const r = phone ? 1.6 : 2;
	const tips = DATA.films
		.map(([title, year, rating, kept]) => `${title}|${year}|${rating}|${Math.round(kept * 100)}`)
		.join('\n');
	f.raw(
		`<g fill="${COLORS.chalk}" fill-opacity="0.42" data-tips="${escapeXml(tips).replace(/\n/g, '&#10;')}">${DATA.films.map(([, , rating, kept], i) => `<circle cx="${n(x(kept))}" cy="${n(y(rating + spread(i)))}" r="${r}"/>`).join('')}</g>`,
		'groups',
	);

	layers(f, phone, (el) => {
		const out = [];
		// The cover wipes off left to right over the first 1.6 s
		const wipe = (t) => easeOut(prog(t, 0.3, 1.6));
		out.push(
			el(
				'rect',
				{ y: top - 8, height: bottom - top + 12, fill: '#151515' },
				{
					x: (t) => n(L - 6 + (R - L + 12) * wipe(t)),
					width: (t) => n((R - L + 12) * (1 - wipe(t))),
				},
			),
		);
		// The median rating of each band of script kept, as a pink step that drops in after the wipe
		RATING_BY_KEPT.forEach((b, i) => {
			const at = 2 + i * 0.25;
			const shown = (t) => (t >= at ? 1 : 0);
			const x0 = x(b.lo) + 3;
			const x1 = x(b.hi) - 3;
			out.push(
				el(
					'rect',
					{
						x: n(x0),
						y: n(y(b.q3)),
						width: n(x1 - x0),
						height: n(y(b.q1) - y(b.q3)),
						fill: COLORS.pink,
						'fill-opacity': 0.16,
					},
					{ opacity: shown },
				),
				el(
					'rect',
					{ x: n(x0), y: n(y(b.rating) - 2), width: n(x1 - x0), height: 4, fill: COLORS.pink },
					{ opacity: shown },
				),
				label(el, (x0 + x1) / 2, y(b.q1) + 12, b.rating.toFixed(1), {
					size: 14,
					color: COLORS.pink,
					anims: { opacity: shown },
				}),
			);
		});
		// Named films: a bigger dot and its name, after the medians
		NAMED[phone ? 'phone' : 'desktop'].forEach(([title, dx, dy, anchor]) => {
			const [, , rating, kept] = film(title);
			const shown = (t) => (t >= 3.2 ? 1 : 0);
			out.push(
				el(
					'circle',
					{
						cx: n(x(kept)),
						cy: n(y(rating)),
						r: 4.5,
						fill: COLORS.paper,
						stroke: '#151515',
						'stroke-width': 1.5,
					},
					{ opacity: shown },
				),
				label(el, x(kept) + dx, y(rating) + dy, SHOWN_AS[title] ?? title, {
					size: 13,
					anchor,
					weight: 600,
					anims: { opacity: shown },
				}),
			);
		});
		return out.join('');
	});
}

const DESKTOP_H = 470 + footHeight(false);
const PHONE_H = 430 + footHeight(true);
export const desktop = {
	height: DESKTOP_H,
	draw: (f) => chart(f, { W: 640, H: DESKTOP_H, phone: false }),
};
export const phone = {
	height: PHONE_H,
	draw: (f) => chart(f, { W: 360, H: PHONE_H, phone: true }),
};
