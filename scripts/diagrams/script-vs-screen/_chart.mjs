// Shared by this post's charts: the sentence-length post's panel, layers and stepped SMIL
// (one build-in when the chart scrolls into view, then a still frame), with this post's data.
// data.json is exported from the bechdel-test repo's data/screen and data/films.
import { readFileSync } from 'node:fs';

import { MUTED, SANS, n } from '../sentence-length-semicolons-punctuation/_chart.mjs';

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

export const DATA = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

export const pct = (v) => `${Math.round(v * 100)}%`;
export const escapeXml = (s) =>
	String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** A y-axis title, rotated to read bottom to top, centred on (x, y). */
export function yAxisLabel(x, y, text) {
	return `<text transform="rotate(-90 ${n(x)} ${n(y)})" x="${n(x)}" y="${n(y)}" text-anchor="middle" dominant-baseline="central" font-family="${SANS}" font-size="13" fill="${MUTED}">${escapeXml(text)}</text>`;
}

/**
 * Gray note lines at the foot of a chart, ending with where the data comes from. The charts get
 * screenshotted and posted without the post around them, so each carries its own key and source.
 */
const SOURCE = {
	desktop: [
		'Data: 2,112 scripts vs. OpenSubtitles, dialogue only; IMDb ratings, Nov 2026. joekarlsson.com',
		'A word counts as said when most of up to 9 subtitle versions have it; 100 cuts checked by ear.',
	],
	phone: [
		'Data: 2,112 scripts vs. OpenSubtitles,',
		'dialogue only; IMDb, Nov 2026. A word',
		'counts when most of up to 9 subtitle',
		'versions have it. joekarlsson.com',
	],
};

/** Height of a chart's footnote: its note lines plus the source lines. */
export const footnoteHeight = (lines, phone, pad = 10) =>
	(lines.length + SOURCE[phone ? 'phone' : 'desktop'].length) * 17 + pad;

export function footnote(f, x, y, lines, phone) {
	[...lines, ...SOURCE[phone ? 'phone' : 'desktop']].forEach((line, i) =>
		f.text(x, y + i * 17, line, { size: 13, color: MUTED, anchor: 'start' }),
	);
}

/** A film as found in DATA.films: [title, year, rating, kept]. */
export function film(title) {
	const found = DATA.films.find(([t]) => t === title);
	if (!found) throw new Error(`no film called ${title} in data.json`);
	return found;
}
