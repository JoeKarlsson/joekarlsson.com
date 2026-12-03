// By release decade: both pass rates climb from the 1970s, while women's share of the words sits
// near a quarter from the 1980s to the 2000s and then rises. The lines draw left to right.
import { COLORS, DATA, MUTED, easeOut, label, layers, n, panel, prog, title } from './_chart.mjs';

const ROWS = DATA.decades;
const SERIES = [
	{ key: 'parser', name: 'Pass rate, my parser', short: 'Pass, parser', color: COLORS.chalk },
	{ key: 'readers', name: 'Pass rate, readers', short: 'Pass, readers', color: MUTED },
	{ key: 'words', name: "Women's share of words", short: "Women's words", color: COLORS.pink },
];

const ALT_NAMES = {
	parser: 'Pass rate by my parser',
	readers: 'Pass rate by bechdeltest.com readers',
	words: "Women's share of the words in the median script",
};
export const alt = `Line chart by release decade, 1970s to 2020s. ${SERIES.map((s) => `${ALT_NAMES[s.key]}: ${ROWS.map((r) => `${r[s.key]}%`).join(', ')}.`).join(' ')}`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(
		f,
		phone,
		phone ? 'More pass, then more words' : 'More films pass. Women got more words later',
	);
	const L = phone ? 52 : 56;
	const R = W - (phone ? 30 : 160);
	const top = phone ? 80 : 84;
	const bottom = H - (phone ? 150 : 58);
	const x = (i) => L + (i / (ROWS.length - 1)) * (R - L);
	const y = (v) => bottom - (v / 80) * (bottom - top);
	[0, 20, 40, 60, 80].forEach((v) => {
		f.line(
			[
				[L, y(v)],
				[R, y(v)],
			],
			{ color: '#2c2c2c', width: 1 },
		);
		f.text(L - 8, y(v), `${v}%`, { size: 13, anchor: 'end', color: MUTED });
	});
	ROWS.forEach((r, i) =>
		f.text(x(i), bottom + 18, phone ? r.decade.slice(2) : r.decade, { size: 13, color: MUTED }),
	);
	if (phone) {
		SERIES.forEach((s, k) => {
			f.line(
				[
					[24, bottom + 52 + k * 26],
					[52, bottom + 52 + k * 26],
				],
				{ color: s.color, width: 3.5 },
			);
			f.text(60, bottom + 52 + k * 26, s.name, {
				size: 14,
				anchor: 'start',
				weight: 700,
				color: s.color,
			});
		});
	}
	layers(f, phone, (el) => {
		const out = [];
		SERIES.forEach((s, k) => {
			const pts = ROWS.map((r, i) => [x(i), y(r[s.key])]);
			ROWS.forEach((r, i) => {
				const at = 0.4 + k * 0.5 + i * 0.18;
				const pr = (t) => easeOut(prog(t, at, 0.4));
				if (i > 0) {
					const [ax, ay] = pts[i - 1];
					const [bx, by] = pts[i];
					out.push(
						el(
							'line',
							{
								x1: n(ax),
								y1: n(ay),
								stroke: s.color,
								'stroke-width': 3.5,
								'stroke-linecap': 'round',
							},
							{ x2: (t) => n(ax + (bx - ax) * pr(t)), y2: (t) => n(ay + (by - ay) * pr(t)) },
						),
					);
				}
				out.push(
					el(
						'circle',
						{ cx: n(pts[i][0]), cy: n(pts[i][1]), r: 4.5, fill: s.color },
						{ opacity: (t) => (pr(t) >= 1 ? 1 : 0) },
					),
					label(el, pts[i][0], pts[i][1] + (s.key === 'parser' ? -14 : 15), `${r[s.key]}`, {
						size: 13,
						color: s.color,
						weight: 700,
						anims: { opacity: (t) => (pr(t) >= 1 ? 1 : 0) },
					}),
				);
			});
			if (!phone) {
				const [lx, ly] = pts[pts.length - 1];
				const nudge = s.key === 'parser' ? -8 : s.key === 'readers' ? 10 : 0;
				out.push(
					label(el, lx + 14, ly + nudge, s.short, {
						size: 14,
						anchor: 'start',
						color: s.color,
						anims: { opacity: (t) => (prog(t, 0.4 + k * 0.5 + 1.2, 0.2) >= 1 ? 1 : 0) },
					}),
				);
			}
		});
		return out.join('');
	});
}

const H_DESK = 360;
const H_PHONE = 420;
export const desktop = {
	height: H_DESK,
	draw: (f) => chart(f, { W: 640, H: H_DESK, phone: false }),
};
export const phone = {
	height: H_PHONE,
	draw: (f) => chart(f, { W: 360, H: H_PHONE, phone: true }),
};
