// Every film with both scores as a dot: Metascore across, IMDb rating up. Pink dots pass the
// Bechdel test by bechdeltest.com readers' verdicts. Above the diagonal, fans like a film more
// than critics do. The dots are drawn once, outside the motion layers; named films land after.
import {
	COLORS,
	DATA,
	MUTED,
	escapeXml,
	label,
	layers,
	n,
	panel,
	title,
	yAxisLabel,
} from './_chart.mjs';

const PTS = DATA.scatter; // [title, year, imdb, metascore, passes]
const LO = 2;
const HI = 9.6;
const NAMED = {
	desktop: [
		['Fight Club', -9, -2, 'end'],
		['The Prestige', -9, 6, 'end'],
		['WALL·E', -9, 10, 'end'],
		['Parasite', 6, -14, 'end'],
	],
	phone: [
		['Fight Club', 8, -9, 'start'],
		['WALL·E', -9, 10, 'end'],
	],
};
const spread = (i) => (((i * 2654435761) >>> 0) / 4294967296 - 0.5) * 0.09;
const pass = PTS.filter((p) => p[4]).length;
// The two outer groups the post compares: IMDb x10 minus Metascore above +14 or below -4
const gap = (p) => Math.round(p[2] * 10) - p[3];
const share = (pts) => Math.round((100 * pts.filter((p) => p[4]).length) / pts.length);
const FANS = PTS.filter((p) => gap(p) > 14);
const CRITICS = PTS.filter((p) => gap(p) < -4);
if (share(FANS) !== 44 || share(CRITICS) !== 59)
	throw new Error(
		`fans/critics groups moved: ${share(FANS)}% / ${share(CRITICS)}%, update the post`,
	);
// The post's in-band check: inside each Metascore band, the third with the widest fan gap
// (gap above the band's 2/3 quantile) against the third critics favor (below its 1/3 quantile)
const quantile = (values, f) => [...values].sort((a, b) => a - b)[Math.floor(f * values.length)];
const IN_BAND = [
	[0, 50, 43, 59],
	[50, 65, 45, 62],
	[65, 80, 48, 62],
	[80, Infinity, 50, 59],
];
for (const [lo, hi, fans, critics] of IN_BAND) {
	const band = PTS.filter((p) => p[3] >= lo && p[3] < hi);
	const gaps = band.map(gap);
	const got = [
		share(band.filter((p) => gap(p) > quantile(gaps, 2 / 3))),
		share(band.filter((p) => gap(p) < quantile(gaps, 1 / 3))),
	];
	if (got[0] !== fans || got[1] !== critics)
		throw new Error(`Metascore ${lo}+ band moved: ${got.join('% / ')}%, update the post`);
}

export const alt = `Scatter chart of ${PTS.length.toLocaleString()} films: Metascore across, IMDb rating up, each dot colored by whether bechdeltest.com readers say it passes the Bechdel test (${pass.toLocaleString()} pass). A diagonal marks where fans and critics agree. Two more lines mark the post's groups: the ${FANS.length} films fans rate furthest above critics pass ${share(FANS)}% of the time, the ${CRITICS.length} films critics rate furthest above fans pass ${share(CRITICS)}%. Named: Fight Club and The Prestige above the line, WALL·E and Parasite below it.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 52 : 70;
	const R = W - (phone ? 16 : 24);
	const top = phone ? 92 : 96;
	const bottom = H - 52;
	const x = (m) => L + (m / 100) * (R - L);
	const y = (r) => bottom - ((r - LO) / (HI - LO)) * (bottom - top);
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(
		f,
		phone,
		phone ? 'Fans rate it higher? It passes less' : 'Films fans rate above critics pass less',
	);
	[2, 4, 6, 8].forEach((r) => {
		f.line(
			[
				[L, y(r)],
				[R, y(r)],
			],
			{ color: '#2c2c2c', width: 1 },
		);
		f.text(L - 8, y(r), String(r), { size: 13, color: MUTED, anchor: 'end' });
	});
	[0, 25, 50, 75, 100].forEach((m) =>
		f.text(x(m), bottom + 16, String(m), { size: 13, color: MUTED }),
	);
	f.text((L + R) / 2, bottom + 34, 'Metascore (critics, out of 100)', { size: 13, color: MUTED });
	f.raw(yAxisLabel(phone ? 16 : 22, (top + bottom) / 2, 'IMDb rating (fans, out of 10)'), 'groups');
	// Where fans and critics agree: IMDb rating = Metascore / 10
	const m0 = LO * 10;
	f.raw(
		`<line x1="${n(x(m0))}" y1="${n(y(LO))}" x2="${n(x(96))}" y2="${n(y(9.6))}" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="5 5"/>`,
		'groups',
	);
	f.text(x(96) - 4, y(9.6) - 12, 'Fans = critics', { size: 13, anchor: 'end', color: MUTED });
	// The group boundaries, parallel to the diagonal: IMDb = (Metascore + gap) / 10
	[14, -4].forEach((g) => {
		const m1 = LO * 10 - g;
		const m2 = Math.min(100, HI * 10 - g);
		f.raw(
			`<line x1="${n(x(Math.max(0, m1)))}" y1="${n(y((Math.max(0, m1) + g) / 10))}" x2="${n(x(m2))}" y2="${n(y((m2 + g) / 10))}" stroke="${MUTED}" stroke-opacity="0.6" stroke-width="1"/>`,
			'groups',
		);
	});
	const r = phone ? 1.5 : 1.9;
	// Passing dots first, then failing, each set in its own colored group inside one data-tips
	// group: chart-tips.ts reads the circles in document order, so the tips follow that order
	const order = [
		...PTS.map((p, i) => [p, i]).filter(([p]) => p[4]),
		...PTS.map((p, i) => [p, i]).filter(([p]) => !p[4]),
	];
	const tips = order
		.map(
			([[t, yr, im, mc, p]]) =>
				`${t}|${yr}|IMDb ${im.toFixed(1)}, Metascore ${mc}|${p ? 'Passes' : 'Fails'}`,
		)
		.join('\n');
	const dot = ([p, i]) =>
		`<circle cx="${Math.round(x(p[3] + spread(i) * 10))}" cy="${Math.round(y(p[2] + spread(i + 7)))}" r="${r}"/>`;
	const passing = order.filter(([p]) => p[4]);
	const failing = order.filter(([p]) => !p[4]);
	f.raw(
		`<g data-tips="${escapeXml(tips).replace(/\n/g, '&#10;')}"><g fill="${COLORS.pink}" fill-opacity="0.75">${passing.map(dot).join('')}</g><g fill="${COLORS.chalk}" fill-opacity="0.4">${failing.map(dot).join('')}</g></g>`,
		'groups',
	);
	f.text(x(phone ? 4 : 6), y(9.1), 'Fans like it more', {
		size: 13,
		anchor: 'start',
		weight: 700,
		color: COLORS.paper,
	});
	f.text(x(phone ? 4 : 6), y(9.1) + 17, `${share(FANS)}% pass · ${FANS.length} films`, {
		size: 13,
		anchor: 'start',
		color: COLORS.paper,
	});
	f.text(R - 6, y(3.6), 'Critics like it more', {
		size: 13,
		anchor: 'end',
		weight: 700,
		color: COLORS.paper,
	});
	f.text(R - 6, y(3.6) + 17, `${share(CRITICS)}% pass · ${CRITICS.length} films`, {
		size: 13,
		anchor: 'end',
		color: COLORS.paper,
	});
	const ly = y(2.6);
	f.raw(
		`<circle cx="${n(R - (phone ? 120 : 150))}" cy="${n(ly)}" r="5" fill="${COLORS.pink}"/>`,
		'groups',
	);
	f.text(R - (phone ? 110 : 140), ly, 'Passes', { size: 13, anchor: 'start' });
	f.raw(
		`<circle cx="${n(R - (phone ? 52 : 74))}" cy="${n(ly)}" r="5" fill="${COLORS.chalk}" fill-opacity="0.4"/>`,
		'groups',
	);
	f.text(R - (phone ? 42 : 64), ly, 'Fails', { size: 13, anchor: 'start' });
	layers(f, phone, (el) =>
		NAMED[phone ? 'phone' : 'desktop']
			.map(([name, dx, dy, anchor]) => {
				const p = PTS.find((q) => q[0] === name);
				if (!p) throw new Error(`no film called ${name}`);
				const shown = (t) => (t >= 0.6 ? 1 : 0);
				return (
					el(
						'circle',
						{
							cx: n(x(p[3])),
							cy: n(y(p[2])),
							r: 4.5,
							fill: p[4] ? COLORS.pink : COLORS.paper,
							stroke: '#151515',
							'stroke-width': 1.5,
						},
						{ opacity: shown },
					) +
					label(el, x(p[3]) + dx, y(p[2]) + dy, name, {
						size: 13,
						anchor,
						anims: { opacity: shown },
					})
				);
			})
			.join(''),
	);
}

export const desktop = { height: 470, draw: (f) => chart(f, { W: 640, H: 470, phone: false }) };
export const phone = { height: 470, draw: (f) => chart(f, { W: 360, H: 470, phone: true }) };
