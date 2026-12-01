// Two panels on one shared time axis (no dual axis): top, how many nominees each ceremony were
// mostly in another language; bottom, the Academy's international share of members.
import {
	COLORS,
	DATA,
	MUTED,
	label,
	layers,
	n,
	panel,
	pct,
	prog,
	source,
	tips,
	title,
} from './_chart.mjs';

const Y0 = 1971;
const Y1 = 2026;

export const alt = `Two charts on one timeline of Oscar ceremonies, 1971 to 2026. Top: Best Picture nominees mostly in another language per ceremony, which is zero almost every year until 2019 and at least one every year since, with three in 2024. Bottom: the Academy's international share of members, unpublished before 2016, when it started recruiting abroad: ${DATA.membership.map(([y, v]) => `${pct(v)} in ${y}`).join(', ')}.`;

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
	const max = 4;
	const yc = (v) => t1 - (v / max) * (t1 - t0);
	[0, 1, 2, 3, 4].forEach((v) => {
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
	// Before 2016 the Academy published no international share: a hatched band says so instead of
	// leaving the years blank, and a line at 2016 marks the start of its push to recruit abroad
	const gapEnd = x(2016) - colW / 2;
	f.raw(
		`<defs><pattern id="bpl-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${COLORS.chalk}" stroke-opacity="0.22" stroke-width="2"/></pattern></defs><rect x="${n(L)}" y="${n(b0)}" width="${n(gapEnd - L)}" height="${n(b1 - b0)}" fill="url(#bpl-hatch)" stroke="${COLORS.chalk}" stroke-opacity="0.35" stroke-dasharray="4 4"/>`,
		'groups',
	);
	f.text(
		(L + gapEnd) / 2,
		(b0 + b1) / 2,
		phone ? 'No published figure' : 'No published figure before 2016',
		{
			size: 13,
			color: MUTED,
		},
	);
	f.raw(
		`<line x1="${n(gapEnd)}" y1="${n(t0 - 6)}" x2="${n(gapEnd)}" y2="${n(b1)}" stroke="${COLORS.pink}" stroke-width="1.5" stroke-dasharray="3 3"/>`,
		'groups',
	);
	f.text(
		gapEnd - 6,
		b0 - 8,
		phone ? '2016: recruiting abroad' : '2016: the Academy starts recruiting abroad',
		{
			size: 13,
			anchor: 'end',
			color: COLORS.pink,
			weight: 700,
		},
	);
	[1971, 1980, 1990, 2000, 2010, 2020, 2026].forEach((yr) =>
		f.text(x(yr), b1 + 16, String(yr), { size: 13, color: MUTED }),
	);
	f.text((L + R) / 2, b1 + 34, 'Oscar ceremony year', { size: 13, color: MUTED });
	// Every ceremony with none gets a small zero mark on the baseline, so the long run of zeros reads
	const zeros = DATA.perCeremony.filter(([, fs]) => !fs.length);
	f.raw(
		`<g fill="${COLORS.chalk}" fill-opacity="0.6">${zeros.map(([yr]) => `<rect x="${n(x(yr) - Math.max(1, colW * 0.25))}" y="${n(yc(0) - 1.5)}" width="${n(Math.max(2, colW * 0.5))}" height="3"/>`).join('')}</g>`,
		'groups',
	);
	const ceremonies = (a, b) => DATA.perCeremony.filter(([yr]) => yr >= a && yr <= b);
	const filmsIn = (rows) => rows.reduce((sum, [, fs]) => sum + fs.length, 0);
	const early = ceremonies(1971, 2018);
	const late = ceremonies(2019, 2026);
	f.text(L + 4, yc(3.4), `1971-2018: ${filmsIn(early)} films in ${early.length} ceremonies`, {
		size: 13,
		anchor: 'start',
		color: MUTED,
	});
	f.text(R, yc(3.4), `${phone ? '' : '2019-2026: '}${filmsIn(late)} in ${late.length}`, {
		size: 13,
		anchor: 'end',
		color: COLORS.pink,
		weight: 700,
	});
	// Hover: each ceremony's whole column, then the membership points
	tips(
		f,
		[
			...DATA.perCeremony.map(([yr, fs]) =>
				[
					`${yr} Oscars`,
					`${yr - 1} releases`,
					fs.length ? `${fs.length} mostly in another language` : '0 mostly in another language',
					...fs.map(([t, lang, s]) => `${t} (${lang}, ${Math.round(s * 100)}%)`),
				].join('|'),
			),
			...DATA.membership.map(
				([yr, v, src]) => `International members|${yr}|${pct(v)} of the Academy|Source: ${src}`,
			),
			'No published figure|1971-2015|The Academy published no international share before 2016|13% in 2016 is the earliest (Screen Daily, Kay 2019)',
		],
		[
			...DATA.perCeremony.map(
				([yr]) =>
					`<rect x="${n(x(yr) - colW / 2)}" y="${n(t0)}" width="${n(colW)}" height="${n(t1 - t0)}"/>`,
			),
			...DATA.membership.map(([yr, v]) => `<circle cx="${n(x(yr))}" cy="${n(ym(v))}" r="4.5"/>`),
			`<rect x="${n(L)}" y="${n(b0)}" width="${n(x(2016) - colW / 2 - L)}" height="${n(b1 - b0)}"/>`,
		],
	);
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
		DATA.perCeremony.forEach(([yr, fs]) => {
			const c = fs.length;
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
			out.push(label(el, x(yr), ym(v) - 12, pct(v), { size: 13, anims: { opacity: shown } }));
		});
		return out.join('');
	});
}

export const desktop = { height: 520, draw: (f) => chart(f, { W: 640, H: 520, phone: false }) };
export const phone = { height: 500, draw: (f) => chart(f, { W: 360, H: 500, phone: true }) };
