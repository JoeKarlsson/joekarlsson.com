// Slope chart: from each site's lowest-rated band to its highest, how often a woman has the most
// lines and how much of the dialogue women speak. The IMDb lines fall; the Metacritic lines don't.
import { COLORS, DATA, MUTED, easeOut, label, layers, n, panel, prog, title } from './_chart.mjs';

const S = DATA.slope;
const PANELS = [
	{ key: 'lead', name: 'A woman has the most lines' },
	{ key: 'words', name: "Women's share of the words" },
];
const SOURCES = [
	{ key: 'imdb', name: 'IMDb (fans)', color: COLORS.chalk },
	{ key: 'meta', name: 'Metacritic (critics)', color: COLORS.pink },
];

export const alt = `Slope chart, two panels, from each site's lowest-rated films to its highest-rated (IMDb: under 6, 6 to 7, 7 to 8, 8 and up; Metacritic: under 50, 50 to 65, 65 to 80, 80 and up). ${PANELS.map((p) => `${p.name}: IMDb ${S[p.key].imdb.join('%, ')}%; Metacritic ${S[p.key].meta.join('%, ')}%.`).join(' ')}`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Who talks, by rating' : 'Who talks, from lowest-rated to highest-rated');
	const pw = phone ? W - 100 : (W - 190) / 2;
	const ph = 170;
	const spots = PANELS.map((_, k) =>
		phone ? { x: 52, y: 128 + k * (ph + 100) } : { x: 54 + k * (pw + 88), y: 130 },
	);
	const yy = (v, y0) => y0 + ph - (v / 40) * ph;
	SOURCES.forEach((s, i) => {
		const lx = phone ? 24 + i * 150 : 24 + i * 180;
		f.raw(
			`<line x1="${lx}" y1="82" x2="${lx + 22}" y2="82" stroke="${s.color}" stroke-width="3.5"/>`,
			'groups',
		);
		f.text(lx + 28, 82, s.name, { size: 13, anchor: 'start', color: COLORS.paper });
	});
	PANELS.forEach((p, k) => {
		const { x, y } = spots[k];
		f.text(x - 30, y - 24, p.name, { size: 14, anchor: 'start', weight: 700 });
		[0, 20, 40].forEach((v) => {
			f.line(
				[
					[x, yy(v, y)],
					[x + pw, yy(v, y)],
				],
				{ color: '#2c2c2c', width: 1 },
			);
			f.text(x - 6, yy(v, y), `${v}%`, { size: 13, anchor: 'end', color: MUTED });
		});
		f.text(x, y + ph + 16, 'Lowest-rated', { size: 13, anchor: 'start', color: MUTED });
		f.text(x + pw, y + ph + 16, 'Highest-rated', { size: 13, anchor: 'end', color: MUTED });
		if (phone) {
			f.text(x, y + ph + 33, 'IMDb <6, Meta <50', { size: 13, anchor: 'start', color: MUTED });
			f.text(x + pw, y + ph + 33, 'IMDb 8+, Meta 80+', { size: 13, anchor: 'end', color: MUTED });
		}
	});
	if (!phone)
		f.text(
			W / 2,
			130 + 170 + 36,
			'Lowest-rated: IMDb under 6, Metacritic under 50. Highest-rated: IMDb 8+, Metacritic 80+',
			{ size: 13, color: MUTED },
		);
	layers(f, phone, (el) => {
		const out = [];
		PANELS.forEach((p, k) => {
			const { x, y } = spots[k];
			const px = (i) => x + (i / 3) * pw;
			SOURCES.forEach((s, j) => {
				const vals = S[p.key][s.key];
				const at = 0.4 + k * 0.8 + j * 0.3;
				const pr = (t) => easeOut(prog(t, at, 0.8));
				vals.slice(1).forEach((v, i) => {
					const a = [px(i), yy(vals[i], y)];
					const b = [px(i + 1), yy(v, y)];
					out.push(
						el(
							'line',
							{
								x1: n(a[0]),
								y1: n(a[1]),
								stroke: s.color,
								'stroke-width': 3.5,
								'stroke-linecap': 'round',
							},
							{
								x2: (t) => n(a[0] + (b[0] - a[0]) * pr(t)),
								y2: (t) => n(a[1] + (b[1] - a[1]) * pr(t)),
							},
						),
					);
				});
				[0, 3].forEach((i) => {
					const above = s.key === 'imdb' ? (i === 0 ? -13 : 15) : i === 0 ? 15 : -13;
					out.push(
						label(el, px(i) + (i === 0 ? 14 : 0), yy(vals[i], y) + above, `${vals[i]}%`, {
							size: 14,
							color: s.color,
							anims: { opacity: (t) => (pr(t) >= 1 ? 1 : 0) },
						}),
					);
				});
			});
		});
		return out.join('');
	});
}

const H_DESK = 130 + 170 + 66;
const H_PHONE = 128 + 2 * (170 + 100);
export const desktop = {
	height: H_DESK,
	draw: (f) => chart(f, { W: 640, H: H_DESK, phone: false }),
};
export const phone = {
	height: H_PHONE,
	draw: (f) => chart(f, { W: 360, H: H_PHONE, phone: true }),
};
