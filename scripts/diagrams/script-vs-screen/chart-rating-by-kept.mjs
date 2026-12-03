// Every film as a dot: how much of its script was said on screen (across) against its IMDb
// rating (up), so the rating reads as the outcome. The dots are drawn once, outside the motion
// layers (2,112 of them twice would double the page); the build-in is a cover that wipes off
// left to right, then the pink median rating of each band of script kept lands.
import {
	COLORS,
	DATA,
	MUTED,
	easeOut,
	escapeXml,
	film,
	label,
	layers,
	n,
	panel,
	pct,
	prog,
	yAxisLabel,
} from './_chart.mjs';

const LO = 2;
const HI = 9.5;
// Films named on the chart: [title, dx, dy, anchor] for the label's offset from its dot
const NAMED = {
	desktop: [
		['Battlefield Earth', 8, 0, 'start'],
		['Inspector Gadget', 8, 0, 'start'],
		['Bridesmaids', 4, 14, 'start'],
		['Interstellar', 8, -6, 'start'],
		['Apocalypse Now', 8, 8, 'start'],
		['The Princess Bride', -8, -10, 'end'],
		['The Dark Knight', -8, 0, 'end'],
		['The Shawshank Redemption', -8, -4, 'end'],
	],
	phone: [
		['Battlefield Earth', 8, 0, 'start'],
		['Bridesmaids', 4, 14, 'start'],
		['Interstellar', 8, -6, 'start'],
		['The Princess Bride', -8, -10, 'end'],
	],
};
// Bands of script kept, as in the post's odds table; each gets its median rating
const KEPT_BANDS = [0, 0.2, 0.4, 0.6, 0.8, 1];
const median = (values) => {
	const sorted = [...values].sort((a, b) => a - b);
	const mid = sorted.length >> 1;
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const RATING_BY_KEPT = KEPT_BANDS.slice(0, -1).map((lo, i) => {
	const hi = KEPT_BANDS[i + 1];
	const ratings = DATA.films
		.filter(([, , , kept]) => kept >= lo && (hi === 1 ? kept <= 1 : kept < hi))
		.map(([, , rating]) => rating);
	return { lo, hi, rating: median(ratings) };
});
// IMDb ratings come in tenths, which stacks the dots in rows; a fixed spread within the
// tenth breaks them up without moving any film out of its rating
const spread = (i) => (((i * 2654435761) >>> 0) / 4294967296 - 0.5) * 0.09;

const band = ({ lo, hi }) =>
	lo === 0 ? `under ${pct(hi)}` : hi === 1 ? `${pct(lo)} or more` : `${pct(lo)} to ${pct(hi)}`;
export const alt = `Scatter chart of ${DATA.films.length.toLocaleString()} films: the share of the script's dialogue said word for word on screen, against IMDb rating. The dots form a wide cloud that tilts up a little. The median rating rises from ${RATING_BY_KEPT[0].rating.toFixed(1)} for films that kept ${band(RATING_BY_KEPT[0])} of their script to ${RATING_BY_KEPT.at(-1).rating.toFixed(1)} for films that kept ${band(RATING_BY_KEPT.at(-1))} (${RATING_BY_KEPT.slice(
	1,
	-1,
)
	.map((b) => `${b.rating.toFixed(1)} for ${band(b)}`)
	.join(
		', ',
	)}). Big exceptions both ways: Interstellar kept 9% and is rated 8.7, Battlefield Earth kept 17% and is rated 2.5, and The Princess Bride kept 97% and is rated 8.0.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 64 : 78;
	const R = W - (phone ? 16 : 24);
	const top = phone ? 92 : 96;
	const bottom = H - 48;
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
	[0, 0.25, 0.5, 0.75, 1].forEach((v) =>
		f.text(x(v), bottom + 16, pct(v), { size: 13, color: MUTED }),
	);
	f.text((L + R) / 2, bottom + 34, 'Script kept word for word (%)', { size: 13, color: MUTED });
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
					{ x: n(x0), y: n(y(b.rating) - 2), width: n(x1 - x0), height: 4, fill: COLORS.pink },
					{ opacity: shown },
				),
				label(el, (x0 + x1) / 2, y(b.rating) - 13, b.rating.toFixed(1), {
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
				label(el, x(kept) + dx, y(rating) + dy, title, {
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

export const desktop = { height: 470, draw: (f) => chart(f, { W: 640, H: 470, phone: false }) };
export const phone = { height: 420, draw: (f) => chart(f, { W: 360, H: 420, phone: true }) };
