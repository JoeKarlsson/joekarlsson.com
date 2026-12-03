// Dickens, 1 of 19 (one copy of each work): each book taken for someone else flies from his shelf
// to that author; the one matched to him stays put. Five land on Robert E. Howard.
import {
	COLORS,
	DATA,
	MUTED,
	PANEL,
	easeOut,
	label,
	layers,
	n,
	panel,
	prog,
	withSource,
} from './_chart.mjs';

const D = DATA.dickens;
const WHO = Object.entries(D.mistaken_for); // largest first, as the data lists them
const T0 = 0.5;
const EACH = 0.16;

const several = WHO.filter(([, k]) => k > 1).map(([name, k]) => `${name} ${k}`);
const ones = WHO.filter(([, k]) => k === 1).map(([name]) => name);
const listed = (names) => `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
export const alt = `Charles Dickens is ${D.right} of ${D.books}: going by punctuation alone, one of his ${D.books} books is matched to him and stays on his shelf. Each of the other ${D.books - D.right} flies to the author it was taken for: ${several.join(', ')}, and one each to ${listed(ones)}.`;

function chart(f, { W, H, phone }) {
	const bw = phone ? 9 : 14;
	const bh = phone ? 13 : 20;
	const step = phone ? 13 : 20;
	// Dickens's shelf: a grid of his books
	const srcCols = phone ? 10 : 4;
	const srcX = phone ? (W - srcCols * step) / 2 : 84;
	const srcY = phone ? 104 : 160;
	const src = (k) => [
		srcX + (k % srcCols) * step + bw / 2,
		srcY + Math.floor(k / srcCols) * (bh + 6) + bh / 2,
	];
	// Where they land: one row per author
	const rowTop = phone ? 186 : 92;
	const rowH = phone ? 26 : 30;
	const nameR = phone ? 196 : 400;
	const rowY = (i) => rowTop + i * rowH;
	const slot = (i, j) => [nameR + 16 + j * step + bw / 2, rowY(i)];

	panel(f, 6, phone ? 46 : 42, W - 12, H - (phone ? 52 : 48));
	f.text(
		phone ? 20 : 16,
		phone ? 18 : 20,
		phone
			? `Dickens: ${D.right} of ${D.books}`
			: `Dickens: ${D.right} of ${D.books}, and ${WHO[0][1]} went to ${WHO[0][0]}`,
		{
			font: 'display',
			size: phone ? 19 : 22,
			anchor: 'start',
			upper: true,
		},
	);
	f.text(
		phone ? 20 : 16,
		phone ? 37 : 62,
		phone
			? 'Who his books were taken for'
			: `Going by punctuation alone, who each of his ${D.books} books was taken for`,
		{
			size: 13,
			anchor: 'start',
			color: MUTED,
		},
	);
	f.text(srcX, srcY - (phone ? 20 : 24), 'Charles Dickens', {
		font: 'display',
		size: phone ? 16 : 18,
		anchor: 'start',
		upper: true,
		color: COLORS.pink,
	});
	WHO.forEach(([name, count], i) => {
		f.text(nameR, rowY(i), name, {
			size: 13,
			anchor: 'end',
			weight: count > 1 ? 700 : 600,
			color: count > 1 ? COLORS.paper : MUTED,
		});
	});

	let k = 0;
	const books = [];
	WHO.forEach(([, count], i) => {
		for (let j = 0; j < count; j++)
			books.push({ k: k++, to: slot(i, j), row: i, last: j === count - 1 });
	});
	const doneAt = T0 + (books.length - 1) * EACH + 0.5;

	layers(f, phone, (el) => {
		const out = [];
		// Where each book stood: an empty outline once it has flown
		books.forEach(({ k }) => {
			const [x, y] = src(k);
			out.push(
				`<rect x="${n(x - bw / 2)}" y="${n(y - bh / 2)}" width="${bw}" height="${bh}" fill="none" stroke="${MUTED}" stroke-width="1.2" stroke-dasharray="2 2"/>`,
			);
		});
		books.forEach(({ k, to, row, last }) => {
			const from = src(k);
			const at = T0 + k * EACH;
			const p = (t) => easeOut(prog(t, at, 0.5));
			out.push(
				el(
					'rect',
					{
						x: n(-bw / 2),
						y: n(-bh / 2),
						width: bw,
						height: bh,
						fill: COLORS.pink,
						stroke: PANEL,
						'stroke-width': 1,
					},
					{
						translate: (t) =>
							`${n(from[0] + (to[0] - from[0]) * p(t))} ${n(from[1] + (to[1] - from[1]) * p(t))}`,
					},
				),
			);
			if (last) {
				const count = WHO[row][1];
				out.push(
					label(el, to[0] + bw / 2 + 8, to[1], String(count), {
						size: 14,
						anchor: 'start',
						color: COLORS.pink,
						anims: { opacity: (t) => (t >= at + 0.5 ? 1 : 0) },
					}),
				);
			}
		});
		// The books matched to Dickens stay on his shelf, after the ones that flew
		for (let s = 0; s < D.right; s++) {
			const [x, y] = src(books.length + s);
			out.push(
				`<rect x="${n(x - bw / 2)}" y="${n(y - bh / 2)}" width="${bw}" height="${bh}" fill="${COLORS.pink}" stroke="${PANEL}" stroke-width="1"/>`,
			);
		}
		const [, lastY] = src(D.books - 1);
		out.push(
			label(
				el,
				phone ? W / 2 : srcX + (srcCols * step) / 2 - 2,
				lastY + (phone ? 26 : 34),
				`${D.right} named Dickens`,
				{
					size: phone ? 15 : 17,
					color: COLORS.pink,
					anims: { opacity: (t) => (t >= doneAt ? 1 : 0) },
				},
			),
		);
		return out.join('');
	});
}

export const desktop = withSource(
	{ height: 440, draw: (f) => chart(f, { W: 640, H: 440, phone: false }) },
	false,
);
export const phone = withSource(
	{ height: 490, draw: (f) => chart(f, { W: 360, H: 490, phone: true }) },
	true,
);
