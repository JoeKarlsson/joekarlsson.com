// Which languages rose and fell: minutes of each of the eight most-heard non-English languages
// by decade, as a grid of numbers. Brighter pink means more minutes.
import { DATA, MUTED, label, layers, n, panel, source, tips, title } from './_chart.mjs';

const LANGS = DATA.languages;
const DEC = DATA.decades;
const cellRgb = (v) => {
	const t = Math.max(0, Math.min(1, Math.sqrt(v / 110)));
	return [34, 34, 34].map((a, i) => Math.round(a + ([255, 79, 216][i] - a) * t));
};
const shade = (v) => `rgb(${cellRgb(v).join(',')})`;
// WCAG relative luminance and contrast ratio
const luminance = (rgb) =>
	rgb
		.map((c) => c / 255)
		.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
		.reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** Black or white, whichever reads better on the cell: between them every shade passes 4.5:1. */
export function cellLabel(v) {
	const bg = luminance(cellRgb(v));
	const onBlack = contrast(bg, 0);
	const onWhite = contrast(bg, 1);
	return onBlack >= onWhite
		? { color: '#000000', ratio: onBlack }
		: { color: '#ffffff', ratio: onWhite };
}
for (const l of DATA.languages)
	for (const [d, v] of Object.entries(l.minutes))
		if (cellLabel(v).ratio < 4.5)
			throw new Error(`chart-languages: ${l.name} ${d} label is under 4.5:1`);

// The subtitle's claim: every cell over 40 minutes is mostly (over half) one or two films
const BRIGHT = 40;
for (const l of LANGS)
	for (const d of DEC) {
		const top2 = l.films[d].slice(0, 2).reduce((sum, [, m]) => sum + m, 0);
		if (l.minutes[d] > BRIGHT && top2 <= l.minutes[d] / 2)
			throw new Error(`chart-languages: ${l.name} ${d} isn't mostly one or two films`);
	}
const SUBTITLE = {
	desktop: [
		`Every cell over ${BRIGHT} minutes is mostly one or two films, such as`,
		"Il Postino and Life Is Beautiful, or I'm Still Here and The Secret Agent",
	],
	phone: [
		`Every cell over ${BRIGHT} minutes is mostly`,
		'one or two films, such as Il Postino',
		"and Life Is Beautiful, or I'm Still Here",
		'and The Secret Agent',
	],
};

export const alt = `Grid of minutes of speech in the eight most-heard non-English languages across all Best Picture nominees, by release decade. ${LANGS.map((l) => `${l.name}: ${DEC.map((d) => `${Math.round(l.minutes[d])} min in the ${d}`).join(', ')}`).join('. ')}. Swedish and Italian peak early, with The Emigrants, Cries and Whispers, Il Postino and Life Is Beautiful; Korean, Portuguese and French peak since 2010.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Which languages, when' : 'Which languages, and when (minutes)');
	const L = phone ? 92 : 130;
	const R = W - (phone ? 16 : 40);
	const sub = phone ? SUBTITLE.phone : SUBTITLE.desktop;
	sub.forEach((line, i) =>
		f.text(phone ? 20 : 16, 66 + i * 18, line, { size: 13, color: MUTED, anchor: 'start' }),
	);
	const top = 66 + sub.length * 18 + 34;
	const cw = (R - L) / DEC.length;
	const ch = phone ? 34 : 36;
	DEC.forEach((d, i) =>
		f.text(
			L + cw * (i + 0.5),
			top - 14,
			phone ? d.replace('2020-25', '2020s').replace(/^(\d\d)(\d\d)s$/, "'$2s") : d,
			{ size: 13, color: MUTED },
		),
	);
	LANGS.forEach((l, j) =>
		f.text(L - 10, top + ch * (j + 0.5), l.name, { size: 14, anchor: 'end', weight: 700 }),
	);
	f.text(
		(L + R) / 2,
		top + LANGS.length * ch + 18,
		phone
			? 'Minutes of speech, all nominees'
			: 'Minutes of speech in all nominees released that decade',
		{ size: 13, color: MUTED },
	);
	// Hover: every cell, with the films that make it up
	tips(
		f,
		'Minutes of each language, by decade',
		LANGS.flatMap((l) =>
			DEC.map((d) =>
				[
					l.name,
					d,
					`${Math.round(l.minutes[d])} min`,
					...l.films[d].map(([t, m]) => `${t}: ${m} min`),
				].join('|'),
			),
		),
		LANGS.flatMap((l, j) =>
			DEC.map(
				(d, i) =>
					`<rect x="${n(L + cw * i)}" y="${n(top + ch * j)}" width="${n(cw)}" height="${n(ch)}"/>`,
			),
		),
	);
	source(f, phone ? 20 : 16, H - 16, 'Source: Babel Strip, measured from the audio');
	layers(f, phone, (el) => {
		const out = [];
		LANGS.forEach((l, j) =>
			DEC.forEach((d, i) => {
				const v = l.minutes[d];
				const at = 0.3 + i * 0.2;
				const shown = (t) => (t >= at ? 1 : 0);
				out.push(
					el(
						'rect',
						{
							x: n(L + cw * i + 2),
							y: n(top + ch * j + 2),
							width: n(cw - 4),
							height: n(ch - 4),
							fill: shade(v),
						},
						{ opacity: shown },
					),
					label(
						el,
						L + cw * (i + 0.5),
						top + ch * (j + 0.5),
						v < 0.5 ? '0' : String(Math.round(v)),
						{ size: 13, color: cellLabel(v).color, anims: { opacity: shown } },
					),
				);
			}),
		);
		return out.join('');
	});
}

export const desktop = { height: 488, draw: (f) => chart(f, { W: 640, H: 488, phone: false }) };
export const phone = { height: 524, draw: (f) => chart(f, { W: 360, H: 524, phone: true }) };
