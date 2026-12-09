// DNS lookups per smart-home gadget in 24 hours, one dot per device, against a phone in daily
// use. Counts are from the home DNS server's per-client stats for the 24 hours to Dec 8, 2026;
// the gadgets are every one identified among its 40 busiest clients, named by type only, on purpose.
import { COLORS } from '../draw.mjs';

const PHONE = 10886; // leaves out lookups that go through iCloud Private Relay
const GADGETS = [
	['A cheap IR remote', [26634]],
	['A streaming projector', [5643]],
	['A soundbar', [3834]],
	['Five music streamers', [3588, 3512, 2501, 2236, 2164]],
	['A smart-light hub', [1913]],
	['Two cameras', [1563, 1108]],
];
const COUNT = GADGETS.reduce((s, [, vals]) => s + vals.length, 0);
const QUIETEST = Math.min(...GADGETS.flatMap(([, vals]) => vals));
const EVERY = Math.round(86400 / QUIETEST);
const MAX = 28000;
const DIM = '#3a3a3a';
const fmt = (v) => v.toLocaleString('en-US');

export const alt = `Dot chart of DNS lookups in 24 hours, one dot per device, for the ${COUNT} gadgets I could identify among my 40 busiest DNS clients, with my phone as a dashed reference line at ${fmt(PHONE)}. ${GADGETS.map(([name, vals]) => `${name}: ${vals.map(fmt).join(', ')}`).join('. ')}. Only the IR remote passes the phone, but even the quietest gadget shown looks something up every ${EVERY} seconds.`;

// Dots in one row that would touch stack above and below the row line, so each device stays countable
function swarm(vals, X, cy, r) {
	const placed = [];
	for (const v of [...vals].sort((a, b) => b - a)) {
		const x = X(v);
		for (let k = 0; k < 9; k++) {
			const dy = Math.ceil(k / 2) * (2 * r + 1) * (k % 2 ? 1 : -1);
			if (placed.every(([px, py]) => (x - px) ** 2 + (cy + dy - py) ** 2 >= (2 * r + 0.5) ** 2)) {
				placed.push([x, cy + dy]);
				break;
			}
		}
	}
	if (placed.length !== vals.length)
		throw new Error(`swarm placed ${placed.length} of ${vals.length} dots`);
	return placed;
}

function chart(f, { x0, x1, top, step, nameX, phone }) {
	const X = (v) => x0 + ((x1 - x0) * v) / MAX;
	const end = top + GADGETS.length * step - (phone ? 6 : 16);
	// On a phone the names sit above each row, so the phone's mark is a short dash per row, not a
	// line through the names
	const marks = phone
		? GADGETS.map(
				(_, i) => `M${X(PHONE)},${top + i * step + 14} L${X(PHONE)},${top + i * step + 42}`,
			)
		: [`M${X(PHONE)},${top - 22} L${X(PHONE)},${end}`];
	f.raw(
		`<path d="${marks.join(' ')}" stroke="${COLORS.paper}" stroke-width="1.5" stroke-dasharray="3 4" fill="none"/>`,
		'groups',
	);
	f.text(X(PHONE) + 6, top - 26, `My phone: ${fmt(PHONE)}`, {
		size: 14,
		anchor: 'start',
		weight: 700,
	});
	GADGETS.forEach(([name, vals], i) => {
		const first = i === 0;
		const color = first ? COLORS.pink : COLORS.paper;
		const rowY = top + i * step;
		const cy = phone ? rowY + 28 : rowY;
		f.text(nameX, phone ? rowY : rowY + 5, name, {
			size: 15,
			anchor: 'start',
			weight: first ? 700 : 400,
			color,
		});
		f.line(
			[
				[x0, cy],
				[x1, cy],
			],
			{ color: DIM, width: 1 },
		);
		swarm(vals, X, cy, 5).forEach(([px, py]) => f.dot(px, py, 5, color));
		if (first)
			f.text(X(vals[0]) - 12, cy + 5, fmt(vals[0]), {
				size: 15,
				anchor: 'end',
				weight: 700,
				color: COLORS.pink,
			});
	});
	[0, 10000, 20000].forEach((v) =>
		f.text(X(v), end + 24, v ? `${v / 1000}k` : '0', { size: 14, color: COLORS.muted }),
	);
	f.note(nameX, end + 50, 'DNS lookups in 24 hours, one dot per device', { size: 14 });
}

export const desktop = {
	height: 480,
	draw(f) {
		f.heading(16, 30, 'Smart gadgets look things up all day', { size: 24 });
		f.note(16, 58, `Even the quietest one here asks every ${EVERY} seconds`, { size: 15 });
		chart(f, { x0: 200, x1: 610, top: 118, step: 46, nameX: 16 });
		f.note(
			16,
			446,
			`My home DNS log, 24 hours to Dec 8, 2026: the ${COUNT} gadgets I could identify in its top 40 clients.`,
			{
				size: 13,
			},
		);
		f.note(
			16,
			464,
			"The phone count leaves out Private Relay, so the phone's real count is higher.",
			{
				size: 13,
			},
		);
	},
};

export const phone = {
	height: 610,
	draw(f) {
		f.heading(12, 28, 'Gadgets look things up all day', { size: 22 });
		f.note(12, 54, `The quietest here asks every ${EVERY} seconds`, { size: 14 });
		chart(f, { x0: 16, x1: 340, top: 112, step: 60, nameX: 12, phone: true });
		f.note(12, 548, 'My home DNS log, 24 hours to Dec 8, 2026:', { size: 13 });
		f.note(12, 566, `the ${COUNT} I could identify in its top 40 clients.`, { size: 13 });
		f.note(12, 584, "The phone's real count is higher (Private Relay).", { size: 13 });
	},
};
