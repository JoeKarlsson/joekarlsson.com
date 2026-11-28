// Shared by this post's charts: the sentence-length post's torn panel, layers and stepped SMIL,
// with this post's numbers. data.json is computed from the bechdel-test repo's data/films.
import { readFileSync } from 'node:fs';

export {
	COLORS,
	MUTED,
	easeOut,
	label,
	layers,
	n,
	panel,
	prog,
} from '../sentence-length-semicolons-punctuation/_chart.mjs';

export const DATA = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));

/** The chart's title, in Anton caps at the top left of the panel. */
export function title(f, phone, text) {
	f.text(phone ? 20 : 16, phone ? 18 : 20, text, {
		font: 'display',
		size: phone ? 19 : 22,
		anchor: 'start',
		upper: true,
	});
}

export { escapeXml, yAxisLabel } from '../script-vs-screen/_chart.mjs';
