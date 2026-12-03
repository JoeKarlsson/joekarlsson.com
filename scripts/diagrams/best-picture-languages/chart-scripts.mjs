// One named row per English-language nominee with a minute or more of foreign speech: the share
// of its dialogue the script marks as foreign (open circle) against the share heard in the film
// (pink dot), on a plain 0-35% scale. Joe approved this design for Nightingale on 2026-11-30
// (babel-strip DECISIONS.md, paper/nightingale/chart_scripts_dots.py) after finding the slope
// chart it replaces confusing. Films made in another language (over 50% heard) are left out:
// their scripts are written in English translation, so the comparison says nothing about them.
import {
	COLORS,
	DATA,
	MUTED,
	label,
	layers,
	n,
	panel,
	prog,
	share,
	source,
	tips,
	title,
} from './_chart.mjs';

const PANEL = '#151515';
const GRID = '#2c2c2c';
const TOP = 0.35; // Lion, the highest English-language film, is 33%
const TICKS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35];

const ENGLISH_FILMS = DATA.scripts
	.filter((s) => s.measured <= 0.5)
	.sort((a, b) => b.measured - a.measured);
// The share is by subtitle time, so a script whose tagged lines match no subtitle reads 0%:
// the card says how many lines it tags (Braveheart's 11)
const scriptCard = (s) =>
	s.planned === 0 && s.marked
		? `0% (${s.marked} tagged ${s.marked === 1 ? 'line' : 'lines'}, none matched to a subtitle)`
		: share(s.planned);
const MORE = ENGLISH_FILMS.filter((s) => s.measured > s.planned);
const LESS = ENGLISH_FILMS.filter((s) => s.measured < s.planned);
// The counts the title, subtitle, alt text and the post's prose rely on
if (
	DATA.scripts.length !== 29 ||
	ENGLISH_FILMS.length !== 24 ||
	MORE.length !== 23 ||
	LESS.length !== 1 ||
	LESS[0].title !== 'Life of Pi' ||
	ENGLISH_FILMS.some((s) => s !== LESS[0] && s.planned >= 0.01) ||
	ENGLISH_FILMS[0].measured >= TOP
)
	throw new Error(
		`chart-scripts: expected 23 of 24 English-language films above their scripts (Life of Pi below) out of 29, all under ${TOP * 100}%; got ${MORE.length} of ${ENGLISH_FILMS.length} out of ${DATA.scripts.length}`,
	);

// A tagged line no subtitle was aligned to adds no time, so the note says how many there are and
// what counting script lines instead of time gives (rq6.json marked_lines_unmatched, planned_share_lines)
const TAGGED = ENGLISH_FILMS.reduce((sum, s) => sum + s.marked, 0);
const UNMATCHED = ENGLISH_FILMS.reduce((sum, s) => sum + s.unmatched, 0);
const MORE_BY_LINES = ENGLISH_FILMS.filter((s) => s.measured > s.plannedLines).length;
// What "the script marks" counts, from babel-strip-data analysis/rq6/rq6.json: tagged lines only.
// Counting stage directions and carrying a speaker's tag through the scene (planned_share_generous)
// puts Julia and A Serious Man above what they play, so 21 of 24. Drafts are from each script's
// title page as Bechdel Script Test labels them (bechdel-test data/screen/<imdb>.json "draft").
const METHOD = {
	desktop: [
		`Script share: lines tagged "(in German)" or SUBTITLED, by subtitle time; ${UNMATCHED} of the`,
		`${TAGGED} tagged lines match no subtitle. Counting lines instead, ${MORE_BY_LINES} of ${ENGLISH_FILMS.length} films have more;`,
		'with stage directions too, 21 of 24. Drafts: 6 shooting scripts, 1 early, 17 unlabeled.',
	],
	phone: [
		'Script share: lines tagged "(in German)"',
		`or SUBTITLED, by subtitle time; ${UNMATCHED} of`,
		`${TAGGED} match no subtitle. Counting lines`,
		`instead, ${MORE_BY_LINES} of ${ENGLISH_FILMS.length}; with stage directions,`,
		'21 of 24. Drafts: 6 shooting scripts,',
		'1 early, 17 unlabeled.',
	],
};

const NOTES = {
	"Schindler's List": {
		desktop: ['← the script marks none of its German'],
		phone: ['← the script', 'marks none', 'of its German'],
	},
	'Life of Pi': {
		desktop: ['← the only film with less than its script marks'],
		phone: ['← the only one', 'below what its', 'script marks'],
	},
};

export const alt = `Dot chart of the ${ENGLISH_FILMS.length} English-language Best Picture nominees with a minute or more of foreign speech, one row per film: the share of dialogue the script marks as foreign, against the share heard in the film. In ${MORE.length} of ${ENGLISH_FILMS.length} the film has more. Every script but Life of Pi's marks under 1%, while most of the films run 2-10% and Lion reaches 33%. The script for Schindler's List marks none of its German. Life of Pi is the one film with less than its script marks: ${share(LESS[0].planned)} marked, ${share(LESS[0].measured)} heard. The five films made in other languages are left out, because their scripts are written in English translation. The script share counts only lines tagged as foreign, by subtitle time; ${UNMATCHED} of the ${TAGGED} tagged lines match no subtitle, so they add no time. Counting script lines instead, ${MORE_BY_LINES} of ${ENGLISH_FILMS.length} films have more; counting stage directions too, 21 of 24 films have more than their scripts.`;

function chart(f, { W, H, phone }) {
	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	title(
		f,
		phone,
		phone
			? 'More foreign dialogue than scripted'
			: 'Films have more foreign dialogue than their scripts mark',
	);
	const sub = `${MORE.length} of ${ENGLISH_FILMS.length} English-language Best Picture nominees with a minute or more of it`;
	if (phone) {
		f.text(20, 66, `${MORE.length} of ${ENGLISH_FILMS.length} English-language nominees with`, {
			size: 13,
			color: MUTED,
			anchor: 'start',
		});
		f.text(20, 84, 'a minute or more of it', { size: 13, color: MUTED, anchor: 'start' });
	} else f.text(16, 66, sub, { size: 13, color: MUTED, anchor: 'start' });
	// The key: what each mark means, in the marks themselves
	const keyY = phone ? 110 : 94;
	const keyX = phone ? 26 : 22;
	f.raw(
		`<circle cx="${keyX}" cy="${keyY}" r="4.5" fill="${PANEL}" stroke="${COLORS.chalk}" stroke-width="1.5"/><circle cx="${keyX + 130}" cy="${keyY}" r="5" fill="${COLORS.pink}"/>`,
		'groups',
	);
	f.text(keyX + 10, keyY, 'in the script', { size: 13, anchor: 'start' });
	f.text(keyX + 140, keyY, 'in the finished film', { size: 13, anchor: 'start' });

	const L = phone ? 164 : 190;
	const R = W - (phone ? 62 : 40);
	const ROW = phone ? 20 : 18;
	const rowsTop = phone ? 146 : 130;
	const x = (v) => L + (v / TOP) * (R - L);
	const y = (i) => rowsTop + i * ROW;
	const rowsBottom = y(ENGLISH_FILMS.length - 1) + ROW / 2;
	TICKS.forEach((t, i) => {
		f.line(
			[
				[x(t), rowsTop - ROW / 2 - 4],
				[x(t), rowsBottom],
			],
			{ color: t ? GRID : MUTED, width: t ? 1 : 1.5 },
		);
		if (!phone || i % 2 === 0)
			f.text(x(t), rowsBottom + 14, `${Math.round(t * 100)}%`, { size: 13, color: MUTED });
	});
	f.text(
		phone ? (W - 12) / 2 : (L + R) / 2,
		rowsBottom + 34,
		phone
			? "Share of dialogue that isn't English"
			: "How much of the film's dialogue isn't in English",
		{ size: 13, color: MUTED },
	);
	ENGLISH_FILMS.forEach((s, i) =>
		f.text(L - 12, y(i), s.title, {
			size: 13,
			anchor: 'end',
			weight: s.measured < s.planned ? 700 : 400,
		}),
	);
	// Hover: each film's whole row
	tips(
		f,
		'What each script marks against what the film says',
		ENGLISH_FILMS.map(
			(s) =>
				`${s.title}|${s.year}|script marks ${scriptCard(s)}|${share(s.measured)} heard in the film`,
		),
		ENGLISH_FILMS.map(
			(_, i) =>
				`<rect x="${phone ? 12 : 10}" y="${n(y(i) - ROW / 2)}" width="${n(R + 8 - (phone ? 12 : 10))}" height="${ROW}"/>`,
		),
	);
	const method = phone ? METHOD.phone : METHOD.desktop;
	method.forEach((line, i) =>
		f.text(phone ? 20 : 16, H - 34 - (method.length - 1 - i) * 17, line, {
			size: 13,
			color: MUTED,
			anchor: 'start',
		}),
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
		const shown = (at) => (t) => (t >= at ? 1 : 0);
		ENGLISH_FILMS.forEach((s, i) => {
			const x1 = x(s.planned);
			const x2 = x(s.measured);
			// Each film's dot travels from what the script marks to what the film plays, top row first
			const travel = (t) => prog(t, 0.4 + i * 0.05, 0.9);
			const at = (t) => x1 + (x2 - x1) * travel(t);
			out.push(
				el(
					'line',
					{
						x1: n(x1),
						y1: n(y(i)),
						y2: n(y(i)),
						stroke: COLORS.chalk,
						'stroke-opacity': 0.45,
						'stroke-width': 1.5,
					},
					{ x2: (t) => n(at(t)) },
				),
				el('circle', {
					cx: n(x1),
					cy: n(y(i)),
					r: 4.5,
					fill: PANEL,
					stroke: COLORS.chalk,
					'stroke-width': 1.5,
				}),
				el('circle', { cy: n(y(i)), r: 5, fill: COLORS.pink }, { cx: (t) => n(at(t)) }),
			);
			const labelX = Math.max(x1, x2) + 10;
			const done = shown(2.6);
			out.push(
				// One decimal on every row, so 8.0% doesn't sit as "8%" next to 32.8%
				label(el, labelX, y(i), `${(s.measured * 100).toFixed(1)}%`, {
					size: 13,
					anchor: 'start',
					weight: 400,
					color: MUTED,
					anims: { opacity: done },
				}),
			);
			const note = NOTES[s.title];
			if (note)
				(phone ? note.phone : note.desktop).forEach((line, j) =>
					out.push(
						label(el, labelX + (phone ? 36 : 40), y(i) + j * ROW, line, {
							size: 13,
							anchor: 'start',
							color: s.measured < s.planned ? COLORS.pink : COLORS.paper,
							anims: { opacity: done },
						}),
					),
				);
		});
		return out.join('');
	});
}

const ROWS_H = (ROW) => ENGLISH_FILMS.length * ROW;
const FOOT = (lines) => 66 + lines * 17;
export const desktop = {
	height: 130 + ROWS_H(18) + FOOT(METHOD.desktop.length),
	draw: (f) =>
		chart(f, { W: 640, H: 130 + ROWS_H(18) + FOOT(METHOD.desktop.length), phone: false }),
};
export const phone = {
	height: 146 + ROWS_H(20) + FOOT(METHOD.phone.length),
	draw: (f) => chart(f, { W: 360, H: 146 + ROWS_H(20) + FOOT(METHOD.phone.length), phone: true }),
};
