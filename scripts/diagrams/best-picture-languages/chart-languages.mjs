// Which languages rose and fell: minutes of each of the eight most-heard non-English languages
// by decade, as a grid of numbers. Brighter pink means more minutes.
import { DATA, MUTED, label, layers, n, panel, source, tips, title } from './_chart.mjs';

const LANGS = DATA.languages;
const DEC = DATA.decades;
const shade = (v) => {
	const t = Math.max(0, Math.min(1, Math.sqrt(v / 110)));
	const mix = (a, b) => Math.round(a + (b - a) * t);
	return `rgb(${mix(34, 255)},${mix(34, 79)},${mix(34, 216)})`;
};

export const alt = `Grid of minutes of speech in the eight most-heard non-English languages across all Best Picture nominees, by release decade. ${LANGS.map((l) => `${l.name}: ${DEC.map((d) => `${Math.round(l.minutes[d])} min in the ${d}`).join(', ')}`).join('. ')}. Swedish and Italian peak early, with The Emigrants, Cries and Whispers, Il Postino and Life Is Beautiful; Korean, Portuguese and French peak since 2010.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Which languages, when' : 'Which languages, and when (minutes)');
	const L = phone ? 92 : 130;
	const R = W - (phone ? 16 : 40);
	const top = 100;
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
						{ size: 13, color: v > 40 ? '#000000' : '#ededed', anims: { opacity: shown } },
					),
				);
			}),
		);
		return out.join('');
	});
}

export const desktop = { height: 470, draw: (f) => chart(f, { W: 640, H: 470, phone: false }) };
export const phone = { height: 470, draw: (f) => chart(f, { W: 360, H: 470, phone: true }) };
