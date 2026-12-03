// Shared by this post's charts: the sentence-length post's panel, layers and stepped SMIL,
// with this post's data. data.json is written by babel-strip's paper/export_figures.py from
// the frozen data (judges, hand labels and language corrections applied).
import { readFileSync } from 'node:fs';

import { COLORS, MUTED, n } from '../sentence-length-semicolons-punctuation/_chart.mjs';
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

// Parasite measures 99.5% and says a few English words on screen, so it never rounds to 100%
export const pct = (v) =>
	v > 0 && v < 0.01 ? '<1%' : v > 0.99 && v < 1 ? '>99%' : `${Math.round(v * 100)}%`;
/** A share as the post prints it: 0.25%, 0.1%, 53.3%, 6.8%. */
export const share = (v) =>
	v === 0 ? '0%' : v < 0.001 ? '<0.1%' : `${Number((v * 100).toFixed(v < 0.01 ? 2 : 1))}%`;
/** A film's main non-English languages, one hover-card line each (the card draws them as bars). */
export const langsText = (langs) =>
	langs.length ? langs.map(([name, min]) => `${name} ${min} min`).join('|') : 'English only';

/**
 * The hover layer: invisible marks the site's hover cards read (src/scripts/chart-tips.ts),
 * one record per mark, in order. Hit areas are whole rows, columns and cells, bigger than what
 * is drawn. attrs adds group attributes such as data-langs. The render step drops the records
 * from the phone copy, which reads them from the desktop copy (scripts/diagrams/phone-tips.mjs).
 * The keyboard steps the marks in record order (data-key-order), so write records in the order a
 * reader would go: rows top to bottom, films by year. name names the chart's keyboard slider
 * (data-slider-name), short enough to hear before its first card.
 */
export function tips(f, name, records, marks, attrs = '') {
	f.raw(
		`<g fill="transparent" stroke="transparent" data-key-order="records" data-slider-name="${escapeXml(name)}" data-tips="${escapeXml(records.join('\n')).replace(/\n/g, '&#10;')}"${attrs}>${marks.join('')}</g>`,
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
// English minutes are dimmed chalk so the pink (another language) carries the eye. At 0.35 the
// two stay apart in lightness under protanopia, where pink turns light blue (at 0.5 it was 1.16:1)
export const ENGLISH = COLORS.chalk;
export const ENGLISH_OPACITY = 0.35;

/** A film as found in DATA.films: [title, year, share, strip, langs]. */
export function film(title) {
	const found = DATA.films.find(([t]) => t === title);
	if (!found) throw new Error(`no film called ${title} in data.json`);
	return found;
}

/**
 * One film's strip as path segments: runs of English and another language, each a closed
 * rectangle (`M x y h w v h h -w z`); minutes with no labeled speech stay the panel color.
 * strip: one character per minute, "." for no speech, "e" for English, any other for a
 * language named in DATA.langs. Callers join every strip's segments into one path per fill
 * (stripPaths): the wall has about 4,500 runs, and a <rect> each made the page slow.
 */
export function stripSegments(strip, x, y, minuteW, h) {
	const out = { pink: '', english: '' };
	const kind = (ch) => (ch === '.' ? 0 : ch === 'e' ? 1 : 2);
	let i = 0;
	while (i < strip.length) {
		const c = kind(strip[i]);
		let j = i;
		while (j < strip.length && kind(strip[j]) === c) j++;
		if (c !== 0) {
			const w = n((j - i) * minuteW);
			out[c === 2 ? 'pink' : 'english'] += `M${n(x + i * minuteW)} ${n(y)}h${w}v${n(h)}h-${w}z`;
		}
		i = j;
	}
	return out;
}

/** Many strips' segments as two paths: pink for another language, dimmed chalk for English. */
export function stripPaths(segments) {
	const pink = segments.map((s) => s.pink).join('');
	const english = segments.map((s) => s.english).join('');
	return `<path d="${english}" fill="${ENGLISH}" fill-opacity="${ENGLISH_OPACITY}"/><path d="${pink}" fill="${COLORS.pink}"/>`;
}

/** The source line under a chart, in muted text. */
export function source(f, x, y, text) {
	f.text(x, y, text, { size: 13, color: MUTED, anchor: 'start' });
}

/**
 * The key: pink, chalk and an outlined black swatch with words, read left to right. The black
 * one names the gaps inside the strips, minutes with no speech.
 */
export function key(f, x, y) {
	f.raw(
		`<rect x="${n(x)}" y="${n(y - 6)}" width="12" height="12" fill="${COLORS.pink}"/><rect x="${n(x + 126)}" y="${n(y - 6)}" width="12" height="12" fill="${ENGLISH}" fill-opacity="${ENGLISH_OPACITY}"/><rect x="${n(x + 196.5)}" y="${n(y - 5.5)}" width="11" height="11" fill="#151515" stroke="${MUTED}"/>`,
		'groups',
	);
	f.text(x + 18, y, 'another language', { size: 13, anchor: 'start' });
	f.text(x + 144, y, 'English', { size: 13, anchor: 'start' });
	f.text(x + 214, y, 'no speech', { size: 13, anchor: 'start' });
}
