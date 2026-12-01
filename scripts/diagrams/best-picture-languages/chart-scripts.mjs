// Slope chart: for the 29 nominees whose script lines up with their subtitles and that have a
// minute or more of foreign speech, the share the script marks as foreign (left) against the
// share measured in the audio (right). Square-root scale; Life of Pi is the one that falls.
import {
	COLORS,
	DATA,
	MUTED,
	label,
	layers,
	n,
	panel,
	pct,
	prog,
	share,
	source,
	tips,
	title,
} from './_chart.mjs';

const FILMS = DATA.scripts;
const FALLS = FILMS.filter((s) => s.measured < s.planned);
const NAMED = ["Schindler's List", 'Traffic', 'Parasite'];

export const alt = `Slope chart of ${FILMS.length} Best Picture nominees with a minute or more of foreign speech: the share of dialogue the screenplay marks as foreign, against the share measured in the audio. ${FILMS.length - FALLS.length} of ${FILMS.length} rise: most scripts mark well under 1%, while the films run 2-15%, and foreign-language films written in English translation rise from 0% to nearly 100%. The one that falls is ${FALLS.map((s) => `${s.title}, from ${share(s.planned)} marked to ${share(s.measured)} heard`).join(', ')}.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(
		f,
		phone,
		phone ? 'The page vs. the screen' : 'Foreign speech: what the script marks vs. what you hear',
	);
	const L = phone ? 110 : 190;
	const R = W - (phone ? 110 : 190);
	const top = 96;
	const bottom = H - 70;
	const y = (s) => bottom - Math.sqrt(s) * (bottom - top);
	f.text(L, top - 26, 'Script marks', { size: 13, weight: 700 });
	f.text(R, top - 26, 'Film plays', { size: 13, weight: 700 });
	[0, 0.01, 0.05, 0.25, 1].forEach((v) => {
		f.text(L - 10, y(v), pct(v), { size: 13, color: MUTED, anchor: 'end' });
		f.text(R + 10, y(v), pct(v), { size: 13, color: MUTED, anchor: 'start' });
	});
	f.line(
		[
			[L, top],
			[L, bottom],
		],
		{ color: MUTED, width: 1.5 },
	);
	f.line(
		[
			[R, top],
			[R, bottom],
		],
		{ color: MUTED, width: 1.5 },
	);
	f.text((L + R) / 2, bottom + 22, 'Share of dialogue not in English (square-root scale)', {
		size: 13,
		color: MUTED,
	});
	// Hover: each film's whole line
	tips(
		f,
		FILMS.map(
			(s) =>
				`${s.title}|${s.year}|${share(s.measured)} in the film|script marks ${share(s.planned)}|${s.marked} marked ${s.marked === 1 ? 'line' : 'lines'}`,
		),
		FILMS.map(
			(s) => `<line x1="${n(L)}" y1="${n(y(s.planned))}" x2="${n(R)}" y2="${n(y(s.measured))}"/>`,
		),
	);
	source(
		f,
		phone ? 20 : 16,
		H - 16,
		phone
			? 'Sources: the scripts; Babel Strip'
			: 'Sources: screenplays aligned with subtitles; Babel Strip (audio)',
	);
	layers(f, phone, (el) => {
		const out = [];
		const draw = (t) => prog(t, 0.3, 1.4);
		FILMS.forEach((s) => {
			const falls = s.measured < s.planned;
			const y0 = y(s.planned);
			const y1 = y(s.measured);
			out.push(
				el(
					'line',
					{
						x1: n(L),
						y1: n(y0),
						stroke: falls ? COLORS.pink : COLORS.chalk,
						'stroke-width': falls ? 3 : 1.4,
						'stroke-opacity': falls ? 1 : 0.55,
					},
					{
						x2: (t) => n(L + (R - L) * draw(t)),
						y2: (t) => n(y0 + (y1 - y0) * draw(t)),
					},
				),
			);
		});
		const shown = (t) => (t >= 1.9 ? 1 : 0);
		(phone ? ['Parasite'] : NAMED).forEach((tname) => {
			const s = FILMS.find((x) => x.title === tname);
			out.push(
				label(el, R + (phone ? 44 : 50), y(s.measured), tname, {
					size: 13,
					anchor: 'start',
					weight: 600,
					anims: { opacity: shown },
				}),
			);
		});
		// The one that falls is named on its own line, above its midpoint
		FALLS.forEach((s) =>
			out.push(
				label(el, (L + R) / 2, (y(s.planned) + y(s.measured)) / 2 - 14, s.title, {
					size: 13,
					color: COLORS.pink,
					anims: { opacity: shown },
				}),
			),
		);
		return out.join('');
	});
}

export const desktop = { height: 480, draw: (f) => chart(f, { W: 640, H: 480, phone: false }) };
export const phone = { height: 460, draw: (f) => chart(f, { W: 360, H: 460, phone: true }) };
