// Where films fail, by IMDb rating: each bar splits the films into the rule they fail on (or
// pass), by bechdeltest.com readers' verdicts. The top-rated films fail every rule more often.
import { COLORS, DATA, MUTED, easeOut, label, layers, n, panel, prog, title } from './_chart.mjs';

const ROWS = DATA.stages;
const STAGES = [
	{ name: 'Fewer than two named women', short: 'Under 2 women', color: '#5a5a5a' },
	{ name: "Women don't talk to each other", short: "Don't talk", color: '#8c8c8c' },
	{ name: 'They only talk about a man', short: 'About a man', color: '#c9c3b8' },
	{ name: 'Passes', short: 'Passes', color: COLORS.pink },
];

const ALT_BANDS = { '8+': '8 and up', 'IMDb Top 250': "bechdeltest.com's IMDb Top 250 list" };
const ALT_STAGES = [
	'fewer than two named women',
	"women don't talk to each other",
	'only about a man',
	'passes',
];
export const alt = `Stacked bar chart: which Bechdel test rule films fail on, by IMDb rating, by bechdeltest.com readers' verdicts. ${ROWS.map((r, row) => `${ALT_BANDS[r.band] ?? r.band}: ${r.stages.map((v, i) => (row ? `${v}%` : `${ALT_STAGES[i]} ${v}%`)).join(', ')}.`).join(' ')}`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, 'Where films fail, by IMDb rating');
	const L = phone ? 24 : 150;
	const R = W - (phone ? 24 : 30);
	const top = phone ? 176 : 128;
	const rowH = phone ? 64 : 46;
	const barH = phone ? 26 : 28;
	// Legend: four colors, four meanings the bars don't say on their own
	STAGES.forEach((s, i) => {
		const lx = phone ? 24 + (i % 2) * 160 : 24 + i * 152;
		const ly = phone ? 82 + Math.floor(i / 2) * 26 : 82;
		f.raw(`<rect x="${lx}" y="${ly - 7}" width="14" height="14" fill="${s.color}"/>`, 'groups');
		f.text(lx + 20, ly, s.short, { size: 13, anchor: 'start', color: COLORS.paper });
	});
	ROWS.forEach((r, i) => {
		const cy = top + i * rowH + (i === ROWS.length - 1 ? (phone ? 14 : 10) : 0);
		const nameY = phone ? cy - barH / 2 - 10 : cy;
		f.text(phone ? L : L - 12, nameY, r.note ? `Top 250 (${r.n})` : `${r.band} (${r.n})`, {
			size: 13,
			anchor: phone ? 'start' : 'end',
			weight: r.band === '8+' || r.note ? 700 : 400,
		});
	});
	f.text(
		(L + R) / 2,
		H - (phone ? 28 : 22),
		phone
			? "Readers' verdicts. Top 250: bechdeltest.com"
			: "Share of films (readers' verdicts). Top 250: bechdeltest.com's list",
		{ size: 13, color: MUTED },
	);
	layers(f, phone, (el) => {
		const out = [];
		ROWS.forEach((r, i) => {
			const cy = top + i * rowH + (i === ROWS.length - 1 ? (phone ? 14 : 10) : 0);
			const yTop = phone ? cy - barH / 2 + 4 : cy - barH / 2;
			let acc = 0;
			r.stages.forEach((v, k) => {
				const x0 = L + (acc / 100) * (R - L);
				// The last segment runs to the edge, so rounded shares that sum to 99 still fill the bar
				const w = k === r.stages.length - 1 ? R - x0 : (v / 100) * (R - L);
				const at = 0.4 + i * 0.2 + k * 0.12;
				const pr = (t) => easeOut(prog(t, at, 0.4));
				out.push(
					el(
						'rect',
						{ x: n(x0), y: n(yTop), height: barH, fill: STAGES[k].color },
						{ width: (t) => n(w * pr(t)) },
					),
				);
				if (v >= 4 && w >= (v >= 10 ? 30 : 22))
					out.push(
						label(el, x0 + w / 2, yTop + barH / 2, `${v}%`, {
							size: 13,
							color: k === 0 ? COLORS.paper : '#111',
							anims: { opacity: (t) => (pr(t) >= 1 ? 1 : 0) },
						}),
					);
				acc += v;
			});
		});
		return out.join('');
	});
}

const H_DESK = 128 + 5 * 46 + 50;
const H_PHONE = 176 + 5 * 64 + 60;
export const desktop = {
	height: H_DESK,
	draw: (f) => chart(f, { W: 640, H: H_DESK, phone: false }),
};
export const phone = {
	height: H_PHONE,
	draw: (f) => chart(f, { W: 360, H: H_PHONE, phone: true }),
};
