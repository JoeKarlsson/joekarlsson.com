// Two panels on one shared time axis (no dual axis): top, how many nominees each ceremony were
// mostly in another language; bottom, the Academy's international share of members.
import { COLORS, DATA, MUTED, layers, n, panel, pct, prog, source, title } from './_chart.mjs';

const Y0 = 1971;
const Y1 = 2026;

export const alt = `Two charts on one timeline of Oscar ceremonies, 1971 to 2026. Top: Best Picture nominees mostly in another language per ceremony, which is zero almost every year until 2019 and at least one every year since, with three in 2024. Bottom: the Academy's international share of members, ${DATA.membership.map(([y, v]) => `${pct(v)} in ${y}`).join(', ')}.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'The list changed' : 'Foreign-language nominees and the voters');
	const L = phone ? 44 : 52;
	const R = W - (phone ? 16 : 24);
	const x = (yr) => L + ((yr - Y0 + 0.5) / (Y1 - Y0 + 1)) * (R - L);
	const colW = (R - L) / (Y1 - Y0 + 1);
	// Top panel: counts
	const t0 = phone ? 96 : 96;
	const t1 = phone ? 250 : 260;
	f.text(
		L,
		t0 - 22,
		phone
			? 'Mostly-foreign nominees per ceremony'
			: 'Nominees mostly in another language, per ceremony',
		{ size: 13, anchor: 'start', weight: 700 },
	);
	const max = 3;
	const yc = (v) => t1 - (v / max) * (t1 - t0);
	[0, 1, 2, 3].forEach((v) => {
		f.line(
			[
				[L, yc(v)],
				[R, yc(v)],
			],
			{ color: v ? '#2c2c2c' : MUTED, width: v ? 1 : 1.5 },
		);
		f.text(L - 8, yc(v), String(v), { size: 13, color: MUTED, anchor: 'end' });
	});
	// Bottom panel: membership
	const b0 = t1 + (phone ? 70 : 70);
	const b1 = H - 78;
	f.text(L, b0 - 22, 'Academy members from outside the US', {
		size: 13,
		anchor: 'start',
		weight: 700,
	});
	const ym = (v) => b1 - (v / 0.3) * (b1 - b0);
	[0, 0.1, 0.2, 0.3].forEach((v) => {
		f.line(
			[
				[L, ym(v)],
				[R, ym(v)],
			],
			{ color: v ? '#2c2c2c' : MUTED, width: v ? 1 : 1.5 },
		);
		f.text(L - 8, ym(v), pct(v), { size: 13, color: MUTED, anchor: 'end' });
	});
	[1971, 1980, 1990, 2000, 2010, 2020, 2026].forEach((yr) =>
		f.text(x(yr), b1 + 16, String(yr), { size: 13, color: MUTED }),
	);
	f.text((L + R) / 2, b1 + 34, 'Oscar ceremony year', { size: 13, color: MUTED });
	source(
		f,
		phone ? 20 : 16,
		H - 16,
		phone
			? 'Sources: Babel Strip; Screen Daily; AP'
			: 'Sources: Babel Strip (audio); Screen Daily 2019, 2020; AP 2025, 2026',
	);
	layers(f, phone, (el) => {
		const out = [];
		DATA.perCeremony.forEach(([yr, c], i) => {
			if (!c) return;
			const grow = (t) => prog(t, 0.3 + (yr - Y0) * 0.02, 0.4);
			const bw = Math.max(2, colW * 0.7);
			out.push(
				el(
					'rect',
					{ x: n(x(yr) - bw / 2), width: n(bw), fill: COLORS.pink },
					{
						y: (t) => n(yc(c * grow(t))),
						height: (t) => n(yc(0) - yc(c * grow(t))),
					},
				),
			);
		});
		const shown = (t) => (t >= 1.8 ? 1 : 0);
		DATA.membership.forEach(([yr, v]) => {
			out.push(
				el(
					'circle',
					{ cx: n(x(yr)), cy: n(ym(v)), r: 4.5, fill: COLORS.chalk },
					{ opacity: shown },
				),
			);
		});
		// Values: label 2016, 2020 where it levels off, and 2026; the points in between are too close to label
		const labelled = [2016, 2020, 2026];
		DATA.membership.forEach(([yr, v]) => {
			if (!labelled.includes(yr)) return;
			out.push(
				el(
					'text',
					{
						x: n(x(yr)),
						y: n(ym(v) - 12),
						'font-family': "var(--font-hanken-grotesk, 'Hanken Grotesk'), Arial, sans-serif",
						'font-size': 13,
						'font-weight': 700,
						fill: COLORS.paper,
						'text-anchor': 'middle',
					},
					{ opacity: shown },
					pct(v),
				),
			);
		});
		return out.join('');
	});
}

export const desktop = { height: 520, draw: (f) => chart(f, { W: 640, H: 520, phone: false }) };
export const phone = { height: 500, draw: (f) => chart(f, { W: 360, H: 500, phone: true }) };
