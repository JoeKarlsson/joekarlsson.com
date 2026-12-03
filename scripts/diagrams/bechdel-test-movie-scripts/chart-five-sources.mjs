// Five rating sites, one row each: the pass rate of the films each site rates lowest (hollow dot)
// and highest (solid dot). The fan sites slide left, the critic sites slide right.
import { COLORS, DATA, MUTED, easeOut, label, layers, n, panel, prog, title } from './_chart.mjs';

const ROWS = DATA.sources;

const ALT_NAMES = {
	Letterboxd: "Letterboxd, on films I've reviewed",
	'Rotten Tomatoes': 'Rotten Tomatoes critics',
};
export const alt = `Dumbbell chart of five rating sites. For each, the pass rate of its lowest-rated films and its highest-rated films, by bechdeltest.com readers' verdicts. ${ROWS.map((s) => `${ALT_NAMES[s.name] ?? s.name}: ${s.low}% to ${s.high}%.`).join(' ')} The three fan sites slope down, the two critic sites slope up.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 24 : 190;
	const R = W - (phone ? 24 : 34);
	const top = phone ? 118 : 110;
	const rowH = phone ? 74 : 52;
	const x = (v) => L + ((v - 35) / (70 - 35)) * (R - L);
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(
		f,
		phone,
		phone ? "Fans' favorites fail more" : "Fans' favorites fail more. Critics' don't",
	);
	// Key: which end is which, since only the alt text said so
	const ky = phone ? 70 : 66;
	f.raw(
		`<circle cx="${phone ? 30 : 200}" cy="${ky}" r="6" fill="${COLORS.chalk}"/><circle cx="${phone ? 160 : 340}" cy="${ky}" r="5" fill="#151515" stroke="${COLORS.chalk}" stroke-width="2.5"/>`,
		'groups',
	);
	f.text(phone ? 40 : 210, ky, 'Highest-rated films', { size: 13, anchor: 'start' });
	f.text(phone ? 170 : 350, ky, 'Lowest-rated films', { size: 13, anchor: 'start' });
	const bottom = top + ROWS.length * rowH - (phone ? 6 : 18);
	[40, 50, 60, 70].forEach((v) => {
		f.line(
			[
				[x(v), top - 18],
				[x(v), bottom],
			],
			{ color: '#2c2c2c', width: 1 },
		);
		f.text(x(v), bottom + 16, `${v}%`, { size: 13, color: MUTED });
	});
	f.text((L + R) / 2, bottom + 36, "Films that pass (bechdeltest.com readers' verdicts)", {
		size: 13,
		color: MUTED,
	});
	ROWS.forEach((s, i) => {
		const cy = top + i * rowH + (phone ? 22 : 0);
		const nameY = phone ? cy - 36 : cy;
		if (phone) {
			f.text(L, nameY, `${s.name} (${s.who})`, { size: 14, anchor: 'start', weight: 700 });
		} else {
			f.text(L - 16, cy - 8, s.name, { size: 14, anchor: 'end', weight: 700 });
			f.text(L - 16, cy + 10, s.who, { size: 13, anchor: 'end', color: MUTED });
		}
	});
	layers(f, phone, (el) => {
		const out = [];
		ROWS.forEach((s, i) => {
			const cy = top + i * rowH + (phone ? 22 : 0);
			const color = s.who === 'critics' ? COLORS.pink : COLORS.chalk;
			const at = 0.4 + i * 0.3;
			const p = (t) => easeOut(prog(t, at, 0.8));
			const pos = (t) => s.low + (s.high - s.low) * p(t);
			out.push(
				el(
					'line',
					{ x1: n(x(s.low)), y1: n(cy), y2: n(cy), stroke: color, 'stroke-width': 3 },
					{ x2: (t) => n(x(pos(t))) },
				),
				el('circle', {
					cx: n(x(s.low)),
					cy: n(cy),
					r: 6,
					fill: '#151515',
					stroke: color,
					'stroke-width': 2.5,
				}),
				label(el, x(s.low), cy - 16, `${s.low}%`, { size: 13, color: MUTED, weight: 400 }),
				el('circle', { cy: n(cy), r: 7.5, fill: color }, { cx: (t) => n(x(pos(t))) }),
				label(el, x(s.high), cy - 16, `${s.high}%`, {
					size: 14,
					color,
					anims: { opacity: (t) => (p(t) >= 1 ? 1 : 0) },
				}),
			);
		});
		return out.join('');
	});
}

const H_DESK = 110 + ROWS.length * 52 + 40;
const H_PHONE = 118 + ROWS.length * 74 + 66;
export const desktop = {
	height: H_DESK,
	draw: (f) => chart(f, { W: 640, H: H_DESK, phone: false }),
};
export const phone = {
	height: H_PHONE,
	draw: (f) => chart(f, { W: 360, H: H_PHONE, phone: true }),
};
