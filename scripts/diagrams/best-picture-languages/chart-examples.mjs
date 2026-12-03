// Four films as strips: what a minute-by-minute language strip looks like up close.
import {
	MUTED,
	film,
	key,
	langsAttr,
	langsText,
	n,
	panel,
	pct,
	share,
	source,
	stripPaths,
	stripSegments,
	tips,
	title,
} from './_chart.mjs';

const FILMS = ['The Godfather Part II', 'Inglourious Basterds', 'Parasite', 'Spotlight'];

export const alt = `Four films as language strips, one column per minute, pink where another language is spoken most. ${FILMS.map(
	(t) => {
		const [, year, share] = film(t);
		return `${t} (${year}): ${pct(share)} not in English`;
	},
).join('; ')}.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(f, phone, phone ? 'Four films up close' : 'Four films, minute by minute');
	const L = phone ? 20 : 24;
	const R = W - (phone ? 16 : 24);
	const top = phone ? 112 : 104;
	key(f, L, top - 30);
	const maxMin = Math.max(...FILMS.map((t) => film(t)[3].length));
	const minuteW = (R - L) / maxMin;
	const gap = phone ? 74 : 70;
	FILMS.forEach((t, i) => {
		const [, year, share, strip] = film(t);
		const y = top + i * gap;
		f.text(L, y, `${t} (${year})`, { size: phone ? 14 : 15, anchor: 'start', weight: 700 });
		f.text(R, y, `${pct(share)} not English`, { size: 13, anchor: 'end', color: MUTED });
		f.raw(
			`<g>${stripPaths([stripSegments(strip, L, y + 14, minuteW, phone ? 22 : 26)])}</g>`,
			'groups',
		);
	});
	tips(
		f,
		'Four films, minute by minute',
		FILMS.map((t) => {
			const [, year, sh, , langs] = film(t);
			return `${t}|${year}|${share(sh)} not in English|${langsText(langs)}`;
		}),
		FILMS.map((t, i) => {
			const strip = film(t)[3];
			return `<rect x="${n(L)}" y="${n(top + i * gap + 10)}" width="${n(strip.length * minuteW)}" height="${phone ? 30 : 34}" data-minutes="${strip}"/>`;
		}),
		langsAttr(),
	);
	const axisY = top + FILMS.length * gap - 18;
	[0, 60, 120, 180].forEach((m) => {
		if (m > maxMin) return;
		f.text(L + m * minuteW, axisY, m === 0 ? '0' : `${m / 60} h`, { size: 13, color: MUTED });
	});
	f.text((L + R) / 2, axisY + 18, 'Minutes into the film', { size: 13, color: MUTED });
	source(f, phone ? 20 : 16, H - 16, 'Source: Babel Strip, measured from the audio');
}

export const desktop = { height: 470, draw: (f) => chart(f, { W: 640, H: 470, phone: false }) };
export const phone = { height: 490, draw: (f) => chart(f, { W: 360, H: 490, phone: true }) };
