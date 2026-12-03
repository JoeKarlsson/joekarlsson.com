// Genres ranked by how much of the script survives: animation at the top, the action-adjacent
// genres at the bottom, comedy in the middle. Each genre shows its film count, and genres under
// SOLID films are drawn faded, since a median of a few dozen films moves easily. Bars grow in
// from zero, top to bottom.
import {
	COLORS,
	DATA,
	MUTED,
	easeOut,
	footnote,
	footnoteHeight,
	label,
	layers,
	n,
	panel,
	pct,
	prog,
} from './_chart.mjs';

const ROWS = DATA.genres;
const LOUD = new Set(['Animation', 'Comedy', 'Action']);
const SOLID = 60;
// Faded names still clear 4.5:1 on the panel; the faded bars carry the fade
const FADED = '#8a8a8a';
const NOTE = {
	desktop: [
		'Dashed line: all 2,112 films. Pink: the genres the post talks about.',
		'Faded: genres under 60 films. Films count in each of their genres.',
	],
	phone: [
		'Dashed line: all films. Pink: the genres the',
		'post talks about. Faded: under 60 films.',
		'Films count in each of their genres.',
	],
};
const clearOf = (at, lineX) => (at <= lineX + 4 && at + 30 >= lineX ? lineX + 5 : at);
const footHeight = (phone) => footnoteHeight(NOTE[phone ? 'phone' : 'desktop'], phone);

export const alt = `Bar chart: median share of the script said word for word on screen, by IMDb genre (genres with 30 or more films; those under ${SOLID} films are drawn faded), against ${pct(DATA.median)} for all films. ${ROWS.map((g) => `${g.genre} ${pct(g.kept)} (${g.n} films)`).join(', ')}.`;

function chart(f, { W, H, phone }) {
	const L = phone ? 132 : 160;
	const R = W - (phone ? 46 : 60);
	const top = phone ? 90 : 96;
	const rowH = phone ? 21 : 22;
	const x = (v) => L + v * (R - L);
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	f.text(
		phone ? 20 : 16,
		phone ? 18 : 20,
		phone ? 'Animation keeps the most' : 'Animated films keep the most of their scripts',
		{
			font: 'display',
			size: phone ? 19 : 22,
			anchor: 'start',
			upper: true,
		},
	);
	ROWS.forEach((g, i) => {
		const cy = top + i * rowH + rowH / 2;
		f.text(L - 10, cy, `${g.genre} (${g.n})`, {
			size: 13,
			anchor: 'end',
			weight: LOUD.has(g.genre) ? 700 : 400,
			color: g.n < SOLID ? FADED : LOUD.has(g.genre) ? COLORS.paper : MUTED,
		});
	});
	const bottom = top + ROWS.length * rowH;
	f.raw(
		`<path d="M${n(x(DATA.median))},${n(top - 16)} L${n(x(DATA.median))},${n(bottom)}" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`,
	);
	f.text(x(DATA.median), top - 26, `All films ${pct(DATA.median)}`, { size: 13, color: MUTED });
	f.text((L + R) / 2, bottom + 18, 'Median script kept word for word (%)', {
		size: 13,
		color: MUTED,
	});
	footnote(f, phone ? 20 : 16, bottom + 44, NOTE[phone ? 'phone' : 'desktop'], phone);
	layers(f, phone, (el) => {
		const out = [];
		ROWS.forEach((g, i) => {
			const cy = top + i * rowH + rowH / 2;
			const at = 0.4 + i * 0.06;
			const p = (t) => easeOut(prog(t, at, 0.6));
			out.push(
				el(
					'rect',
					{
						x: n(x(0)),
						y: n(cy - 7),
						height: 14,
						fill: LOUD.has(g.genre) ? COLORS.pink : COLORS.chalk,
						opacity: g.n < SOLID ? 0.4 : 1,
					},
					{ width: (t) => n((x(g.kept) - x(0)) * p(t)) },
				),
				// a value label that would sit on the all-films line moves just past it
				label(el, clearOf(x(g.kept) + 6, x(DATA.median)), cy, pct(g.kept), {
					size: 13,
					anchor: 'start',
					color: MUTED,
					anims: { opacity: (t) => (p(t) >= 1 ? 1 : 0) },
				}),
			);
		});
		return out.join('');
	});
}

const rows = ROWS.length;
const DESKTOP_H = 96 + rows * 22 + 50 + footHeight(false);
const PHONE_H = 90 + rows * 21 + 46 + footHeight(true);
export const desktop = {
	height: DESKTOP_H,
	draw: (f) => chart(f, { W: 640, H: DESKTOP_H, phone: false }),
};
export const phone = {
	height: PHONE_H,
	draw: (f) => chart(f, { W: 360, H: PHONE_H, phone: true }),
};
