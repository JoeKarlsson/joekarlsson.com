// Fixable high and critical findings per app from a Trivy scan of the homelab's running images
// (Dec 5, 2026), split by whether the app answers the internet. One dot per app, unnamed on
// purpose: these are an app's weaknesses, and naming them would publish a target list.
import { COLORS } from '../draw.mjs';

const PUBLIC = [9, 32, 42, 64, 120, 475];
const HOME = [
	2, 5, 6, 6, 7, 8, 9, 12, 12, 13, 16, 17, 24, 27, 28, 31, 34, 55, 65, 67, 69, 77, 83, 86, 90, 148,
	155, 156, 161, 231, 231, 238, 268, 398, 400, 1123,
];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const TOTAL = sum(PUBLIC) + sum(HOME);
const pct = (a) => Math.round((100 * sum(a)) / TOTAL);
if (TOTAL !== 5100 || sum(PUBLIC) !== 742)
	throw new Error(`scan counts moved: ${sum(PUBLIC)} of ${TOTAL}, update the post`);
const fmt = (v) => v.toLocaleString('en-US');
const DIM = '#3a3a3a';
const GRAY = '#8a8a8a';
const LO = 0;
const HI = Math.log10(2000);

export const alt = `Beeswarm on a log scale of fixable high and critical findings per app, one dot per app, Docker images only. ${PUBLIC.length} scanned apps that answer the internet hold ${fmt(sum(PUBLIC))} findings (${pct(PUBLIC)}%); ${HOME.length} apps reachable only from home hold ${fmt(sum(HOME))} (${pct(HOME)}%). The internet-facing row is the short list to fix first. A finding is one fixable CVE in one package of one image; three internet-facing apps outside Docker weren't scanned.`;

// Place dots largest first, each as close to the row's center line as it fits without overlap
function swarm(vals, X, cy, r) {
	const placed = [];
	for (const v of [...vals].sort((a, b) => b - a)) {
		const x = X(v);
		for (let k = 0; k < 40; k++) {
			const dy = k ? Math.ceil(k / 2) * (2 * r + 1) * (k % 2 ? 1 : -1) : 0;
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

function chart(f, { x0, x1, top, r, phone }) {
	const X = (v) => x0 + ((x1 - x0) * (Math.log10(v) - LO)) / (HI - LO);
	let y = top;
	for (const [name, vals, color] of [
		['Answers the internet', PUBLIC, COLORS.pink],
		['Home network only', HOME, GRAY],
	]) {
		f.text(x0 - 8, y, name, {
			size: 16,
			anchor: 'start',
			weight: 700,
			color: color === GRAY ? COLORS.paper : color,
		});
		f.text(x0 - 8, y + 20, `${vals.length} apps, ${fmt(sum(vals))} findings (${pct(vals)}%)`, {
			size: 14,
			anchor: 'start',
			color: COLORS.muted,
		});
		const cy = y + (phone ? 62 : 58);
		f.line(
			[
				[x0, cy],
				[x1, cy],
			],
			{ color: DIM, width: 1 },
		);
		const pts = swarm(vals, X, cy, r);
		pts.forEach(([px, py]) => f.dot(px, py, r, color));
		y = cy + Math.max(...pts.map(([, py]) => Math.abs(py - cy))) + r + 40;
	}
	const axis = y - 22;
	f.line(
		[
			[x0, axis],
			[x1, axis],
		],
		{ color: COLORS.muted, width: 1 },
	);
	[1, 10, 100, 1000].forEach((v) =>
		f.text(X(v), axis + 20, fmt(v), {
			size: 14,
			color: COLORS.muted,
			anchor: v === 1 ? 'start' : 'middle',
		}),
	);
	f.note(
		x0 - 8,
		axis + 44,
		phone
			? 'Findings per app, log scale'
			: 'Findings per app, log scale (each step is 10 times more)',
		{
			size: 14,
		},
	);
	return axis + 44;
}

export const desktop = {
	height: 440,
	draw(f) {
		f.heading(16, 30, 'Fix the top row first', { size: 24 });
		f.note(
			16,
			58,
			`A stranger can reach ${PUBLIC.length} of these apps. Their findings are the short list.`,
			{
				size: 15,
			},
		);
		chart(f, { x0: 24, x1: 616, top: 100, r: 6 });
		f.note(
			16,
			384,
			'Trivy scan of my running Docker images, Dec 5, 2026. A finding: one fixable high or',
			{
				size: 13,
			},
		);
		f.note(
			16,
			402,
			'critical CVE in one package of one image. Three internet-facing apps run outside Docker',
			{
				size: 13,
			},
		);
		f.note(16, 420, "and weren't scanned; two home apps had no findings.", { size: 13 });
	},
};

export const phone = {
	height: 520,
	draw(f) {
		f.heading(12, 28, 'Fix the top row first', { size: 22 });
		f.note(12, 54, `${PUBLIC.length} apps a stranger can reach: the short list`, { size: 14 });
		chart(f, { x0: 20, x1: 344, top: 96, r: 5, phone: true });
		f.note(12, 418, 'Trivy scan of my running Docker images,', { size: 13 });
		f.note(12, 436, 'Dec 5, 2026. A finding: one fixable high or', { size: 13 });
		f.note(12, 454, 'critical CVE in one package of one image.', { size: 13 });
		f.note(12, 472, '3 internet-facing apps outside Docker', { size: 13 });
		f.note(12, 490, "weren't scanned; 2 home apps had no findings.", { size: 13 });
	},
};
