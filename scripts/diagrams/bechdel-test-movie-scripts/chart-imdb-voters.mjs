// Who rated 12 Angry Men on IMDb, from IMDb's own breakdown (archived September 12, 2022, before
// IMDb removed it): twenty figures for the voters who gave a gender, and a bar for their ages.
import { COLORS, DATA, MUTED, label, layers, n, panel, prog, title } from './_chart.mjs';

const V = DATA.imdbVotes;
const total = V.men + V.women;
const menOf20 = Math.round((V.men / total) * 20);
const ageTotal = V.ages.reduce((s, [, c]) => s + c, 0);
const pct = (c, t) => Math.round((c / t) * 100);

export const alt = `Pictogram: who rated 12 Angry Men on IMDb, from IMDb's ratings page archived on September 12, 2022. Of voters who gave a gender, ${V.men.toLocaleString()} were men and ${V.women.toLocaleString()} women, ${pct(V.men, total)}% men, drawn as ${menOf20} of 20 figures. By age: ${V.ages
	.filter(([, c]) => pct(c, ageTotal) > 0)
	.map(([a, c]) => `${a} ${pct(c, ageTotal)}%`)
	.join(', ')}.`;

const person = (cx, cy, s, fill) =>
	`<circle cx="${n(cx)}" cy="${n(cy - s * 0.62)}" r="${n(s * 0.22)}" fill="${fill}"/><path d="M${n(cx - s * 0.32)},${n(cy + s * 0.42)} Q${n(cx - s * 0.32)},${n(cy - s * 0.3)} ${n(cx)},${n(cy - s * 0.3)} Q${n(cx + s * 0.32)},${n(cy - s * 0.3)} ${n(cx + s * 0.32)},${n(cy + s * 0.42)} Z" fill="${fill}"/>`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Who rated 12 Angry Men' : 'Who rated 12 Angry Men on IMDb');
	const perRow = phone ? 10 : 20;
	const s = phone ? 30 : 28;
	const x0 = phone ? 24 : 26;
	const y0 = phone ? 110 : 112;
	f.text(x0, y0 - 34, `${pct(V.men, total)}% men, ${pct(V.women, total)}% women`, {
		size: 15,
		anchor: 'start',
		weight: 700,
	});
	const rows = Math.ceil(20 / perRow);
	const ageY = y0 + rows * (s + 8) + 34;
	f.text(x0, ageY - 18, 'Age', { size: 15, anchor: 'start', weight: 700 });
	f.text(x0, H - (phone ? 26 : 22), 'IMDb ratings page, archived September 12, 2022', {
		size: 13,
		anchor: 'start',
		color: MUTED,
	});
	layers(f, phone, (el) => {
		const out = [];
		for (let i = 0; i < 20; i++) {
			const cx = x0 + (i % perRow) * (s + 2) + s / 2;
			const cy = y0 + Math.floor(i / perRow) * (s + 8) + s / 2;
			const woman = i >= menOf20;
			const shown = (t) => (t >= 0.3 + i * 0.05 ? 1 : 0);
			out.push(
				el('g', {}, { opacity: shown }, person(cx, cy, s, woman ? COLORS.pink : COLORS.chalk)),
			);
		}
		const barW = W - 2 * x0;
		let acc = 0;
		const colors = ['#5a5a5a', '#8c8c8c', COLORS.pink, '#c9c3b8'];
		V.ages.forEach(([a, c], k) => {
			const w = (c / ageTotal) * barW;
			const xx = x0 + acc;
			const shown = (t) => n(prog(t, 1.4 + k * 0.15, 0.3));
			out.push(
				el(
					'rect',
					{ x: n(xx), y: n(ageY), width: n(w), height: 30, fill: colors[k] },
					{ opacity: shown },
				),
			);
			if (phone && w > 40)
				out.push(
					label(el, xx + w / 2, ageY + 44, a.replace(' to ', '-').replace(' and over', '+'), {
						size: 13,
						color: MUTED,
						anims: { opacity: shown },
					}),
				);
			if (w > (phone ? 50 : 70))
				out.push(
					label(
						el,
						xx + w / 2,
						ageY + 15,
						phone ? `${pct(c, ageTotal)}%` : `${a}: ${pct(c, ageTotal)}%`,
						{ size: 13, color: '#111', anims: { opacity: shown } },
					),
				);
			acc += w;
		});
		return out.join('');
	});
}

export const desktop = { height: 300, draw: (f) => chart(f, { W: 640, H: 300, phone: false }) };
export const phone = { height: 364, draw: (f) => chart(f, { W: 360, H: 364, phone: true }) };
