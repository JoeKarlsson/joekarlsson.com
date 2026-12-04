// The hero chart: words between periods draws left to right, then semicolons and colons
// start counting as stops and the lower lines drop out of it. The pink gap that opens is the
// glued sentences, counted at the rate each mark actually glues (the post's 40%); the dashed
// line is the upper bound with every semicolon and colon counted as a stop (48%).
import {
	span,
	COLORS,
	DATA,
	MUTED,
	easeOut,
	label,
	layers,
	n,
	panel,
	pathOf,
	prog,
	withSource,
} from './_chart.mjs';

const P = DATA.sentence_length_50yr;

// "1700-1749" reads as "1700–49" in the alt text
const peak = P.reduce((top, p) => (p.between_periods > top.between_periods ? p : top));
const modern = P.find((p) => p.period.startsWith('1900'));
const last = P.at(-1);
const books = P.reduce((sum, p) => sum + p.n, 0);
// "about 40%; every weighted count in the paper 34-49%" -> "about 40%"
const GLUED_SHARE = DATA.every_count_headline.split(';')[0];

export const alt = `Line chart of median sentence length in ${books} dated Project Gutenberg books (duplicate copies removed), by 50-year period from ${P[0].period.slice(0, 4)} to ${last.period.slice(-4)}. Counting only periods, question marks and exclamation marks as sentence ends, sentences peak at ${peak.between_periods} words in ${span(peak.period)} and fall to ${modern.between_periods} in ${span(modern.period)} and ${last.between_periods} in ${span(last.period)}. Counting each semicolon and colon as a stop only as often as it glues two clauses, the second line runs from ${peak.between_weighted_stops} in ${span(peak.period)} to ${modern.between_weighted_stops} in ${span(modern.period)}, so ${GLUED_SHARE} of the drop is punctuation. Counting every semicolon and colon as a stop, a dashed line runs from ${peak.between_stops} to ${modern.between_stops}. The lines meet at about ${last.between_stops} in ${span(last.period)}. The gap, the glued sentences, is widest before 1800.`;

const T_DRAW = 0.3;
const DRAW = 1.6;
const T_DROP = 2.2;
const T_LABELS = 3.4;

function chart(f, { W, H, phone }) {
	const L = 76;
	const R = W - (phone ? 26 : 40);
	const T = phone ? 172 : 96;
	const B = H - 86;
	const px = (i) => L + (i * (R - L)) / (P.length - 1);
	const py = (v) => B - (v / 32) * (B - T);
	const size = 13;

	panel(f, 6, phone ? 54 : 44, W - 12, H - (phone ? 60 : 50));
	(phone
		? ['About 40% of the drop', 'is punctuation']
		: ['About 40% of the drop is punctuation']
	).forEach((line, i) =>
		f.text(phone ? 20 : 16, (phone ? 18 : 20) + i * 20, line, {
			font: 'display',
			size: phone ? 19 : 22,
			anchor: 'start',
			upper: true,
		}),
	);
	[0, 10, 20, 30].forEach((v) => {
		f.line(
			[
				[L, py(v)],
				[R, py(v)],
			],
			{ color: v ? '#303030' : MUTED, width: v ? 1 : 1.5 },
		);
		f.text(L - 10, py(v), String(v), { size, anchor: 'end', color: MUTED });
	});
	P.forEach((p, i) => {
		f.text(
			px(i),
			B + 20,
			phone ? p.period.slice(0, 4) : p.period.replace(/^(\d{4})-\d\d(\d\d)$/, '$1-$2'),
			{
				size,
				color: COLORS.paper,
				weight: 600,
			},
		);
		f.text(px(i), B + 40, String(p.n), { size, color: MUTED });
	});
	f.text(phone ? 20 : 14, B + 40, 'books', { size, anchor: 'start', color: MUTED });
	f.text(
		phone ? 20 : 14,
		B + 58,
		phone
			? 'Median words per sentence, by book. Last: 1950–74'
			: 'Median words per sentence, by book. 938 books, duplicate copies removed.',
		{
			size,
			anchor: 'start',
			color: MUTED,
		},
	);

	const drawn = (t) => easeOut(prog(t, T_DRAW, DRAW));
	const dropOf = (i, t) => easeOut(prog(t, T_DROP + i * 0.12, 0.6));
	const fallTo = (key) => (i, t) =>
		py(P[i].between_periods + (P[i][key] - P[i].between_periods) * dropOf(i, t));
	const weightedY = fallTo('between_weighted_stops');
	const allY = fallTo('between_stops');
	const periodsPts = P.map((p, i) => [px(i), py(p.between_periods)]);
	const ptsOf = (yOf) => (t) => P.map((_, i) => [px(i), yOf(i, t)]);
	const weightedPts = ptsOf(weightedY);
	const allPts = ptsOf(allY);
	const shown = (start) => (t) => (t >= start ? 1 : 0);
	// Desktop: the key sits in the empty band under the lines. Phone: four rows above the plot.
	const keyX = phone ? 20 : R - 286;
	const keyY = phone ? 78 : py(8.6);
	const keyRow = phone ? 19 : 21;
	const KEY = [
		{ color: COLORS.pink, text: 'words between periods (. ? !)', at: 0 },
		{
			color: COLORS.chalk,
			text: 'stops: ; and : weighted by glue rate',
			at: T_DROP,
		},
		{
			color: MUTED,
			dash: '5 5',
			text: phone ? 'stops: every ; and :' : 'stops: every ; and : counted',
			at: T_DROP,
		},
		// A phone has no room for the label inside the gap, so the key names it
		...(phone ? [{ area: true, text: 'pink area: glued sentences', at: T_LABELS }] : []),
	];

	layers(f, phone, (el) =>
		[
			el(
				'path',
				{ fill: COLORS.pink, 'fill-opacity': 0.32, class: 'd-paper' },
				{
					d: (t) => pathOf([...periodsPts, ...weightedPts(t).reverse()]) + ' Z',
				},
			),
			// The upper bound: every semicolon and colon counted, muted and dashed
			el(
				'path',
				{
					fill: 'none',
					stroke: MUTED,
					'stroke-width': 2.5,
					'stroke-dasharray': '5 5',
					'stroke-linejoin': 'round',
				},
				{
					d: (t) => pathOf(allPts(t)),
					opacity: shown(T_DROP),
				},
			),
			el(
				'path',
				{
					d: pathOf(periodsPts),
					fill: 'none',
					stroke: COLORS.pink,
					'stroke-width': 4,
					'stroke-linejoin': 'round',
					'stroke-linecap': 'round',
					pathLength: 1,
					'stroke-dasharray': 1,
					class: 'd-flow',
				},
				{
					'stroke-dashoffset': (t) => n(1 - drawn(t)),
				},
			),
			...periodsPts.map(([x, y], i) =>
				el(
					'circle',
					{ cx: n(x), cy: n(y), r: 5.5, fill: COLORS.pink },
					{
						opacity: (t) => (drawn(t) * (P.length - 1) >= i - 0.01 ? 1 : 0),
					},
				),
			),
			el(
				'path',
				{
					fill: 'none',
					stroke: COLORS.chalk,
					'stroke-width': 4,
					'stroke-linejoin': 'round',
					'stroke-linecap': 'round',
					class: 'd-flow',
				},
				{
					d: (t) => pathOf(weightedPts(t)),
					opacity: shown(T_DROP),
				},
			),
			...P.map((_, i) =>
				el(
					'circle',
					{ cx: n(px(i)), r: 5.5, fill: COLORS.chalk, stroke: '#151515', 'stroke-width': 2 },
					{
						cy: (t) => n(weightedY(i, t)),
						opacity: shown(T_DROP),
					},
				),
			),
			...(phone
				? []
				: [
						label(el, px(2.42), py(25.4), 'GLUED SENTENCES', {
							font: 'display',
							size: 15,
							color: COLORS.paper,
							anims: { opacity: shown(T_LABELS) },
						}),
					]),
			label(el, px(2), py(P[2].between_periods) - 15, P[2].between_periods.toFixed(1), {
				size: phone ? 14 : 16,
				color: COLORS.pink,
				anims: { opacity: shown(T_DRAW + DRAW * 0.3) },
			}),
			// Raised on a phone, where the climb in from 1850–99 runs close under it
			label(
				el,
				px(6),
				py(P[6].between_periods) - (phone ? 21 : 15),
				P[6].between_periods.toFixed(1),
				{
					size: phone ? 14 : 16,
					color: COLORS.pink,
					anims: { opacity: shown(T_DRAW + DRAW * 0.9) },
				},
			),
			// 1700–49: the weighted value left of its dot, above the climbing lines. The every-mark
			// value (21.9) isn't labelled: any spot near its dot sits on a line; the alt and prose give it
			label(
				el,
				px(2) - 10,
				py(P[2].between_weighted_stops) - 2,
				P[2].between_weighted_stops.toFixed(1),
				{
					size: phone ? 14 : 16,
					color: COLORS.chalk,
					anchor: 'end',
					anims: { opacity: shown(T_LABELS) },
				},
			),
			label(
				el,
				px(6),
				py(P[6].between_weighted_stops) + 18,
				P[6].between_weighted_stops.toFixed(1),
				{
					size: phone ? 14 : 16,
					color: COLORS.chalk,
					anims: { opacity: shown(T_LABELS) },
				},
			),
			...KEY.flatMap((k, i) => {
				const y = keyY + i * keyRow;
				return [
					k.area
						? el(
								'rect',
								{
									x: n(keyX),
									y: n(y - 7),
									width: 22,
									height: 14,
									fill: COLORS.pink,
									'fill-opacity': 0.32,
								},
								{ opacity: shown(k.at) },
							)
						: el(
								'line',
								{
									x1: n(keyX),
									x2: n(keyX + 22),
									y1: n(y),
									y2: n(y),
									stroke: k.color,
									'stroke-width': k.dash ? 2.5 : 4,
									'stroke-dasharray': k.dash,
									'stroke-linecap': k.dash ? undefined : 'round',
								},
								{ opacity: shown(k.at) },
							),
					label(el, keyX + 30, y, k.text, {
						size: phone ? 13 : 14,
						anchor: 'start',
						weight: 600,
						anims: { opacity: shown(k.at) },
					}),
				];
			}),
		].join(''),
	);
}

export const desktop = withSource(
	{ height: 462, draw: (f) => chart(f, { W: 640, H: 462, phone: false }) },
	false,
);
export const phone = withSource(
	{ height: 510, draw: (f) => chart(f, { W: 360, H: 510, phone: true }) },
	true,
);
