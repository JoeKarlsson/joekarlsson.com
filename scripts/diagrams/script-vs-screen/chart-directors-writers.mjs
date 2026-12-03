// Six directors, one row each, a dot per film: the writer-directors bunch up, the directors who
// shoot other people's scripts spread out, and each row says which kind it is. Each dot has a
// hover title; the row's median is pink.
import {
	COLORS,
	DATA,
	MUTED,
	easeOut,
	escapeXml,
	footnote,
	footnoteHeight,
	label,
	layers,
	n,
	panel,
	pct,
	prog,
} from './_chart.mjs';

const median = (xs) => {
	const a = [...xs].sort((p, q) => p - q);
	const m = a.length >> 1;
	return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
// Who wrote or co-wrote their own films; Scorsese and Spielberg mostly shoot other writers'
// scripts. Nolan didn't write Insomnia (Hillary Seitz did)
const WRITES = {
	'Joel Coen': 'writes his own',
	'Billy Wilder': 'writes his own',
	'Christopher Nolan': 'wrote 10 of these 11',
	'Quentin Tarantino': 'writes his own',
	'Martin Scorsese': "mostly others' scripts",
	'Steven Spielberg': "mostly others' scripts",
};
const NOTE = {
	desktop: [
		'Six well-known directors I picked. Each dot is a film; pink: his median.',
		"Dashed: all films. Interstellar's script online is an early 2008 draft.",
	],
	phone: [
		'Six well-known directors I picked.',
		'Each dot is a film; pink: his median;',
		"dashed: all films. Interstellar's script",
		'online is an early 2008 draft.',
	],
};
const footHeight = (phone) => footnoteHeight(NOTE[phone ? 'phone' : 'desktop'], phone);
const ROWS = DATA.directors.map((d) => ({ ...d, median: median(d.films.map((film) => film[2])) }));

// The chart's short labels, spelled out for the alt text
const WRITES_IN_FULL = {
	'writes his own': 'writes his own scripts',
	"mostly others' scripts": "mostly shoots other writers' scripts",
};
const DRAFT_NOTE = { Interstellar: ' (an early 2008 draft)' };
const at = ([title, , kept]) => `${title} at ${pct(kept)}${DRAFT_NOTE[title] ?? ''}`;
export const alt = `Dot chart: the share of each film's script said word for word on screen, for six well-known directors I picked. ${ROWS.map((d) => `${d.name} (${WRITES_IN_FULL[WRITES[d.name]] ?? WRITES[d.name]}), ${d.films.length} films: median ${pct(d.median)}, from ${at(d.films.at(-1))} to ${at(d.films[0])}.`).join(' ')} A dashed line marks all films, at ${pct(DATA.median)}.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 20 : 170;
	const R = W - (phone ? 28 : 30);
	const top = phone ? 96 : 96;
	const rowH = phone ? 62 : 50;
	const x = (v) => L + v * (R - L);
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	f.text(phone ? 20 : 16, phone ? 18 : 20, 'Who sticks to the page', {
		font: 'display',
		size: phone ? 19 : 22,
		anchor: 'start',
		upper: true,
	});
	const bottom = top + ROWS.length * rowH - 10;
	[0, 0.5, 1].forEach((v) => {
		f.line(
			[
				[x(v), top - 14],
				[x(v), bottom],
			],
			{ color: '#2c2c2c', width: 1 },
		);
		f.text(x(v), bottom + 16, pct(v), { size: 13, color: MUTED });
	});
	f.text((L + R) / 2, bottom + 34, 'Script kept word for word (%)', { size: 13, color: MUTED });
	// The all-films line runs only through the dot rows, clear of the names above them on phones
	ROWS.forEach((_, i) => {
		const cy = top + i * rowH + (phone ? 22 : 10);
		f.raw(
			`<path d="M${n(x(DATA.median))},${n(cy - 14)} L${n(x(DATA.median))},${n(cy + 14)}" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`,
		);
	});
	footnote(f, phone ? 20 : 16, bottom + 60, NOTE[phone ? 'phone' : 'desktop'], phone);
	// Interstellar's low dot is an early draft: say so where it sits
	const nolan = ROWS.findIndex((d) => d.name === 'Christopher Nolan');
	const [, , interstellar] = DATA.directors[nolan].films.find(
		([title]) => title === 'Interstellar',
	);
	f.text(x(interstellar) - 6, top + nolan * rowH + (phone ? 22 : 10) + 17, '2008 draft', {
		size: 13,
		color: MUTED,
		anchor: 'start',
	});

	// Every dot at its resting place, invisible, for the hover card (src/scripts/chart-tips.ts):
	// the drawn dots move during the build-in and exist twice (live and still layers)
	const rest = ROWS.flatMap((d, i) =>
		d.films.map((film) => [film, top + i * rowH + (phone ? 22 : 10)]),
	);
	const tips = rest
		.map(([[title, year, kept, rating]]) => `${title}|${year}|${rating}|${Math.round(kept * 100)}`)
		.join('\n');
	f.raw(
		`<g fill-opacity="0" data-tips="${escapeXml(tips).replace(/\n/g, '&#10;')}">${rest.map(([[, , kept], cy]) => `<circle cx="${n(x(kept))}" cy="${n(cy)}" r="6"/>`).join('')}</g>`,
	);

	layers(f, phone, (el) => {
		const out = [];
		ROWS.forEach((d, i) => {
			const cy = top + i * rowH + (phone ? 22 : 10);
			const at = 0.5 + i * 0.35;
			const nameY = phone ? cy - 22 : cy;
			out.push(
				label(el, phone ? L : L - 14, nameY, `${d.name} (${d.films.length})`, {
					size: 13,
					anchor: phone ? 'start' : 'end',
					weight: 700,
				}),
				label(el, phone ? R : L - 14, phone ? nameY : cy + 15, WRITES[d.name], {
					size: 13,
					anchor: 'end',
					color: MUTED,
				}),
			);
			d.films.forEach(([, , kept], j) => {
				// each dot drops from above its row onto its value, a few frames apart
				const p = (t) => easeOut(prog(t, at + j * 0.03, 0.4));
				out.push(
					el(
						'circle',
						{ cx: n(x(kept)), r: phone ? 5 : 6, fill: COLORS.chalk, 'fill-opacity': 0.8 },
						{ cy: (t) => n(cy - 16 * (1 - p(t))), opacity: (t) => (p(t) > 0 ? 1 : 0) },
					),
				);
			});
			const shown = (t) => (t >= at + 0.9 ? 1 : 0);
			out.push(
				el(
					'rect',
					{ x: n(x(d.median) - 1.5), y: n(cy - 12), width: 3, height: 24, fill: COLORS.pink },
					{ opacity: shown },
				),
			);
		});
		return out.join('');
	});
}

const DESKTOP_H = 440 + footHeight(false);
const PHONE_H = 520 + footHeight(true);
export const desktop = {
	height: DESKTOP_H,
	draw: (f) => chart(f, { W: 640, H: DESKTOP_H, phone: false }),
};
export const phone = {
	height: PHONE_H,
	draw: (f) => chart(f, { W: 360, H: PHONE_H, phone: true }),
};
