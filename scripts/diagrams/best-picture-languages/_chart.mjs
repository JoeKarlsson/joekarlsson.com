// Shared by this post's charts: the sentence-length post's panel, layers and stepped SMIL,
// with this post's data. data.json is written by babel-strip's paper/export_figures.py from
// the frozen data (judges, hand labels and language corrections applied).
import { readFileSync } from 'node:fs';

import { COLORS, MUTED, SANS, n } from '../sentence-length-semicolons-punctuation/_chart.mjs';
import { escapeXml } from '../script-vs-screen/_chart.mjs';

export {
	COLORS,
	MUTED,
	SANS,
	easeOut,
	label,
	layers,
	n,
	panel,
	prog,
} from '../sentence-length-semicolons-punctuation/_chart.mjs';
export { title } from '../bechdel-test-movie-scripts/_chart.mjs';
export { escapeXml, yAxisLabel } from '../script-vs-screen/_chart.mjs';

export const DATA = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

export const pct = (v) => (v > 0 && v < 0.01 ? '<1%' : `${Math.round(v * 100)}%`);
/** A share as the post prints it: 0.25%, 0.1%, 53.3%, 6.8%. */
export const share = (v) =>
	v === 0 ? '0%' : v < 0.001 ? '<0.1%' : `${Number((v * 100).toFixed(v < 0.01 ? 2 : 1))}%`;
/** A film's main non-English languages, one hover-card line each (the card draws them as bars). */
export const langsText = (langs) =>
	langs.length ? langs.map(([name, min]) => `${name} ${min} min`).join('|') : 'English only';

/**
 * The hover layer: invisible marks the site's hover cards read (src/scripts/chart-tips.ts),
 * one record per mark, in order. Hit areas are whole rows, columns and cells, bigger than what
 * is drawn. attrs adds group attributes such as data-langs.
 */
export function tips(f, records, marks, attrs = '') {
	f.raw(
		`<g fill="transparent" stroke="transparent" data-tips="${escapeXml(records.join('\n')).replace(/\n/g, '&#10;')}"${attrs}>${marks.join('')}</g>`,
		'groups',
	);
}

/** data-langs for a strip group: "a=Italian;b=Japanese;..." from DATA.langs. */
export const langsAttr = () =>
	` data-langs="${escapeXml(
		Object.entries(DATA.langs)
			.map(([c, name]) => `${c}=${name}`)
			.join(';'),
	)}"`;
// English minutes are dimmed chalk so the pink (another language) carries the eye
export const ENGLISH = COLORS.chalk;
export const ENGLISH_OPACITY = 0.5;

/** A film as found in DATA.films: [title, year, share, strip, langs]. */
export function film(title) {
	const found = DATA.films.find(([t]) => t === title);
	if (!found) throw new Error(`no film called ${title} in data.json`);
	return found;
}

/**
 * One film's strip as SVG rects: runs of English (chalk) and another language (pink); minutes
 * with no labeled speech stay the panel color. strip: one character per minute, "." for no
 * speech, "e" for English, any other for a language named in DATA.langs.
 */
export function stripRects(strip, x, y, minuteW, h) {
	const out = [];
	let i = 0;
	while (i < strip.length) {
		const kind = (ch) => (ch === '.' ? 0 : ch === 'e' ? 1 : 2);
		const c = kind(strip[i]);
		let j = i;
		while (j < strip.length && kind(strip[j]) === c) j++;
		if (c !== 0) {
			const fill = c === 2 ? COLORS.pink : ENGLISH;
			const op = c === 2 ? '' : ` fill-opacity="${ENGLISH_OPACITY}"`;
			out.push(
				`<rect x="${n(x + i * minuteW)}" y="${n(y)}" width="${n((j - i) * minuteW)}" height="${n(h)}" fill="${fill}"${op}/>`,
			);
		}
		i = j;
	}
	return out.join('');
}

/** The source line under a chart, in muted text. */
export function source(f, x, y, text) {
	f.text(x, y, text, { size: 13, color: MUTED, anchor: 'start' });
}

/** The legend-free key: a pink and a chalk swatch with words, read left to right. */
export function key(f, x, y) {
	f.raw(
		`<rect x="${n(x)}" y="${n(y - 6)}" width="12" height="12" fill="${COLORS.pink}"/><rect x="${n(x + 160)}" y="${n(y - 6)}" width="12" height="12" fill="${ENGLISH}" fill-opacity="${ENGLISH_OPACITY}"/>`,
		'groups',
	);
	f.text(x + 18, y, 'another language', { size: 13, anchor: 'start' });
	f.text(x + 178, y, 'English', { size: 13, anchor: 'start' });
}
