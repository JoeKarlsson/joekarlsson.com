// Every nominee as a dot by decade: the pile at zero and the tail. The y axis is a square
// root scale, labeled at real percentages, so the pile near 0% and the tail near 100% both
// show; the pink bar is each decade's median.
import {
	COLORS,
	DATA,
	MUTED,
	label,
	langsText,
	layers,
	n,
	panel,
	pct,
	share,
	source,
	tips,
	title,
	yAxisLabel,
} from './_chart.mjs';

const DECADE = (y) => (y >= 2020 ? '2020-25' : `${Math.floor(y / 10) * 10}s`);
const median = (xs) => {
	const s = [...xs].sort((a, b) => a - b);
	return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const BY = Object.fromEntries(
	DATA.decades.map((d) => [d, DATA.films.filter(([, y]) => DECADE(y) === d)]),
);
const NAMED = [
	'The Emigrants',
	'Parasite',
	'Inglourious Basterds',
	'The Godfather Part II',
	'Anatomy of a Fall',
];
const spread = (i) => (((i * 2654435761) >>> 0) / 4294967296 - 0.5) * 0.7;

/**
 * A median as the post prints it. With an even count whose two middle films differ (2020-25:
 * 0.2% and 0.3%, already rounded), their average would be false precision, so it's a range.
 */
const medianText = (xs) => {
	const s = [...xs].sort((a, b) => a - b);
	const [a, b] = [s[Math.floor((s.length - 1) / 2)], s[Math.floor(s.length / 2)]];
	return a === b ? share(a) : `${share(a).replace('%', '')}-${share(b)}`;
};
const shares = (d) => BY[d].map(([, , s]) => s);
const OVER = 0.1;
const over = (d) => shares(d).filter((s) => s > OVER).length;
const LAST = DATA.decades.at(-1);

export const alt = `Dot plot of the non-English share of every Best Picture nominee, by decade. In every decade most films sit in a pile at or near zero, under 1%, and the median stays near zero: ${DATA.decades.map((d) => `${d} ${medianText(shares(d))}`).join(', ')}. The change is in the tail of films with a lot of foreign speech, which is biggest in 2020-25, where ${over(LAST)} of ${BY[LAST].length} films are over 10%.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'The pile and the tail' : 'The pile and the tail, by decade');
	const L = phone ? 62 : 80;
	const R = W - (phone ? 16 : 24);
	const top = phone ? 80 : 80;
	const bottom = H - 86;
	const y = (s) => bottom - Math.sqrt(s) * (bottom - top);
	const band = (R - L) / DATA.decades.length;
	const GRID = [0, 0.01, 0.05, OVER, 0.25, 0.5, 1];
	GRID.forEach((v) => {
		if (v === OVER)
			f.raw(
				`<line x1="${n(L)}" y1="${n(y(v))}" x2="${n(R)}" y2="${n(y(v))}" stroke="${MUTED}" stroke-dasharray="4 4"/>`,
				'groups',
			);
		else
			f.line(
				[
					[L, y(v)],
					[R, y(v)],
				],
				{ color: v ? '#2c2c2c' : MUTED, width: v ? 1 : 1.5 },
			);
		f.text(L - 8, y(v), pct(v), { size: 13, color: MUTED, anchor: 'end' });
	});
	DATA.decades.forEach((d, i) => {
		const cx = L + band * (i + 0.5);
		f.text(cx, bottom + 16, phone ? d.replace('2020-25', '2020s') : d, { size: 13, color: MUTED });
		f.text(cx, bottom + 32, String(BY[d].length), { size: 13, color: MUTED });
	});
	f.text((L + R) / 2, bottom + 50, 'Release decade (number of films)', { size: 13, color: MUTED });
	// The tail the prose counts: films over 10% in the latest decade, above the dashed line
	// above the 100% line, where nothing is plotted; a label at the line sat on dots
	f.text(
		L + 4,
		top - 20,
		phone
			? `2020s: ${over(LAST)} of ${BY[LAST].length} over 10%`
			: `Dashed line, 10%: ${over(LAST)} of ${BY[LAST].length} films are over it in 2020-25`,
		{ size: 13, color: MUTED, anchor: 'start' },
	);
	f.raw(yAxisLabel(phone ? 18 : 22, (top + bottom) / 2, 'Not in English (% of speech)'), 'groups');
	const r = phone ? 2 : 2.6;
	const all = DATA.decades.flatMap((d, i) =>
		BY[d].map((fm, j) => [fm, L + band * (i + 0.5 + spread(j + i * 97))]),
	);
	f.raw(
		`<g fill="${COLORS.chalk}" fill-opacity="0.5">${all.map(([[, , s], cx]) => `<circle cx="${n(cx)}" cy="${n(y(s))}" r="${r}"/>`).join('')}</g>`,
		'groups',
	);
	// Hover: every dot, then every decade's median bar
	tips(
		f,
		'Non-English share of each nominee, by decade',
		[
			...all.map(
				([[t, yr, s, , langs]]) => `${t}|${yr}|${share(s)} not in English|${langsText(langs)}`,
			),
			...DATA.decades.map(
				(d) =>
					`${d} median|${BY[d].length} nominees|${medianText(shares(d))} not in English|${over(d)} over 10%`,
			),
		],
		[
			...all.map(([[, , s], cx]) => `<circle cx="${n(cx)}" cy="${n(y(s))}" r="${r}"/>`),
			...DATA.decades.map((d, i) => {
				const m = median(BY[d].map(([, , s]) => s));
				return `<rect x="${n(L + band * i + 8)}" y="${n(y(m) - 2)}" width="${n(band - 16)}" height="4"/>`;
			}),
		],
	);
	source(
		f,
		phone ? 20 : 16,
		H - 16,
		phone
			? 'Square-root scale. Source: Babel Strip'
			: 'Square-root scale, so the pile near zero shows. Source: Babel Strip',
	);
	layers(f, phone, (el) => {
		const out = [];
		DATA.decades.forEach((d, i) => {
			const m = median(BY[d].map(([, , s]) => s));
			const at = 0.4 + i * 0.25;
			const shown = (t) => (t >= at ? 1 : 0);
			const x0 = L + band * i + 8;
			const x1 = L + band * (i + 1) - 8;
			out.push(
				el(
					'rect',
					{ x: n(x0), y: n(y(m) - 2), width: n(x1 - x0), height: 4, fill: COLORS.pink },
					{ opacity: shown },
				),
			);
		});
		const shownNames = (t) => (t >= 2.2 ? 1 : 0);
		const onGrid = (s) => s <= 0.9 && GRID.some((v) => Math.abs(y(v) - y(s)) < 7);
		(phone ? NAMED.slice(0, 3) : NAMED).forEach((t) => {
			const hit = all.find(([[tt]]) => tt === t);
			if (!hit) return;
			const [[, , s], cx] = hit;
			const left = cx > (L + R) / 2;
			out.push(
				el(
					'circle',
					{
						cx: n(cx),
						cy: n(y(s)),
						r: 4.5,
						fill: COLORS.paper,
						stroke: '#151515',
						'stroke-width': 1.5,
					},
					{ opacity: shownNames },
				),
				// a label on a gridline reads as struck through (The Godfather Part II sat on 25%), so lift it
				label(el, cx + (left ? -8 : 8), y(s) + (s > 0.9 ? 12 : 0) - (onGrid(s) ? 10 : 0), t, {
					size: 13,
					anchor: left ? 'end' : 'start',
					weight: 600,
					anims: { opacity: shownNames },
				}),
			);
		});
		// A key above the 100% line, where nothing is drawn: a label at the bars sat on
		// the 2020-25 median, pink on pink
		const keyShown = (t) => (t >= 1.8 ? 1 : 0);
		out.push(
			el(
				'rect',
				{ x: n(R - 74), y: n(top - 22), width: 20, height: 4, fill: COLORS.pink },
				{ opacity: keyShown },
			),
			label(el, R - 4, top - 20, 'median', {
				size: 13,
				anchor: 'end',
				color: COLORS.pink,
				anims: { opacity: keyShown },
			}),
		);
		return out.join('');
	});
}

export const desktop = { height: 486, draw: (f) => chart(f, { W: 640, H: 486, phone: false }) };
export const phone = { height: 446, draw: (f) => chart(f, { W: 360, H: 446, phone: true }) };
