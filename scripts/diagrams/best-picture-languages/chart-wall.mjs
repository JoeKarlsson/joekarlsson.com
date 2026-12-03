// The hero: all 351 nominees as thin strips, one row per film, oldest at the top, each column
// a minute colored by the language heard most in it. The rows are drawn once, outside the
// motion layers; the build-in is a cover that wipes off top to bottom.
import {
	DATA,
	MUTED,
	easeOut,
	key,
	langsAttr,
	langsText,
	layers,
	n,
	panel,
	prog,
	share,
	source,
	stripPaths,
	stripSegments,
	tips,
	title,
} from './_chart.mjs';

const MAXMIN = Math.max(...DATA.films.map(([, , , s]) => s.length));

export const alt = `Every Best Picture nominee from 1970 to 2025, ${DATA.films.length} films, drawn as one thin row each, oldest at the top, with each minute colored pink where another language is spoken most and pale where English is. The wall is almost all pale. Solid pink rows are films made in another language, such as The Emigrants and Cries and Whispers in the 1970s and Parasite, Drive My Car and The Secret Agent at the bottom, where they turn up far more often since 2016.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(
		f,
		phone,
		phone ? '351 nominees, minute by minute' : 'Every Best Picture nominee, minute by minute',
	);
	const L = phone ? 52 : 62;
	const R = W - (phone ? 16 : 24);
	const top = phone ? 92 : 92;
	const bottom = H - (phone ? 74 : 70);
	const rowH = (bottom - top) / DATA.films.length;
	const minuteW = (R - L) / MAXMIN;
	key(f, L, top - 22);
	const rows = DATA.films.map(([, , , strip], i) =>
		stripSegments(strip, L, top + i * rowH, minuteW, Math.max(0.6, rowH - 0.4)),
	);
	f.raw(`<g>${stripPaths(rows)}</g>`, 'groups');
	// Hover: one row per film; the card names the film and, along the row, that minute's language
	tips(
		f,
		'Every Best Picture nominee, 1970 to 2025',
		DATA.films.map(
			([t, yr, sh, , langs]) => `${t}|${yr}|${share(sh)} not in English|${langsText(langs)}`,
		),
		DATA.films.map(
			([, , , strip], i) =>
				`<rect x="${n(L)}" y="${n(top + i * rowH)}" width="${n(strip.length * minuteW)}" height="${n(rowH)}" data-minutes="${strip}"/>`,
		),
		langsAttr(),
	);
	// Decade ticks at each decade's first film
	let last = '';
	DATA.films.forEach(([, year], i) => {
		const dec = year >= 2020 ? '2020' : `${Math.floor(year / 10) * 10}`;
		if (dec === last) return;
		last = dec;
		f.text(L - 8, top + i * rowH, `${dec}s`, {
			size: 13,
			color: MUTED,
			anchor: 'end',
		});
	});
	[0, 60, 120, 180].forEach((m) => {
		if (m > MAXMIN) return;
		f.text(L + m * minuteW, bottom + 14, m === 0 ? '0' : `${m / 60} h`, { size: 13, color: MUTED });
	});
	f.text((L + R) / 2, bottom + 32, 'Minutes into the film', { size: 13, color: MUTED });
	source(
		f,
		phone ? 20 : 16,
		H - 16,
		phone
			? 'Source: Babel Strip, from the audio'
			: 'Source: Babel Strip, measured from the audio, 1970-2025 releases',
	);
	layers(f, phone, (el) => {
		const wipe = (t) => easeOut(prog(t, 0.3, 2));
		return el(
			'rect',
			{ x: n(L - 2), width: n(R - L + 4), fill: '#151515' },
			{
				y: (t) => n(top - 2 + (bottom - top + 4) * wipe(t)),
				height: (t) => n((bottom - top + 4) * (1 - wipe(t))),
			},
		);
	});
}

export const desktop = { height: 860, draw: (f) => chart(f, { W: 640, H: 860, phone: false }) };
export const phone = { height: 640, draw: (f) => chart(f, { W: 360, H: 640, phone: true }) };
