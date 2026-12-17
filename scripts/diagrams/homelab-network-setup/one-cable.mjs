// An animated figure: traffic from the NAS, Wi-Fi and internet piles up at the one 1G cable
// between the house switch and the MikroTik, while one backup crosses the wide 20G links
// between the servers. SMIL stepped at 12 fps, like doom-mcp-server/go-to-walk.mjs; reduced
// motion and the pause button get the finished frame (.anim-live / .anim-still in motion.css).
import { COLORS } from '../draw.mjs';

export const alt =
	'Animated figure: pink dots of traffic from the NAS, the Wi-Fi and the internet gather in the 1G UniFi switch and pile up at the single 1G cable down to the MikroTik, crossing it one at a time, while one chalk dot, a backup, crosses the wide 20G links between the two servers.';

const FPS = 12;
const DOTS = 16;
const ARRIVE_EVERY = 0.38;
const SERVE_EVERY = 0.9;
const T_FIRST = 0.4;
const T_BACKUP = 2.0;
const BACKUP_DUR = 2.4;
const T_HOLD = 6.6;
const HOLD = 1.6;
const FADE = 0.5;

const n = (v) => Math.round(v * 10) / 10;

/** A point a fraction u along a polyline. */
function along(pts, u) {
	const legs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	let left = legs.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, u));
	for (let i = 0; i < legs.length; i++) {
		if (left <= legs[i] || i === legs.length - 1) {
			const k = legs[i] ? Math.min(1, left / legs[i]) : 0;
			return [
				pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
				pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
			];
		}
		left -= legs[i];
	}
	return pts.at(-1);
}

/** Where each dot is at time t: [x, y, visible]. */
function stateAt(t, L) {
	const fade = t > T_HOLD + HOLD ? Math.max(0, 1 - (t - T_HOLD - HOLD) / FADE) : 1;
	const tt = Math.min(t, T_HOLD);
	const arrive = (i) => T_FIRST + i * ARRIVE_EVERY;
	// The cable serves one dot at a time, in arrival order.
	const start = [];
	for (let i = 0; i < DOTS; i++) start[i] = Math.max(arrive(i), i ? start[i - 1] + SERVE_EVERY : 0);
	const dots = Array.from({ length: DOTS }, (_, i) => {
		const src = L.sources[i % L.sources.length];
		if (tt < arrive(i) - 0.5) return [src[0], src[1], 0];
		if (tt < arrive(i)) {
			const u = (tt - (arrive(i) - 0.5)) / 0.5;
			return [src[0] + (L.entry[0] - src[0]) * u, src[1] + (L.entry[1] - src[1]) * u, 1];
		}
		if (tt < start[i]) {
			const waiting = start.filter((s, j) => j < i && s > tt).length;
			return [L.entry[0] + L.queue[0] * waiting, L.entry[1] + L.queue[1] * waiting, 1];
		}
		const u = (tt - start[i]) / SERVE_EVERY;
		if (u >= 1) return [...L.cable.at(-1), 0];
		return [...along(L.cable, u), 1];
	});
	const bu = (tt - T_BACKUP) / BACKUP_DUR;
	const backup = bu > 0 && bu < 1 ? [...along(L.wide, bu), 1] : [...L.wide[0], 0];
	return { dots, backup, fade };
}

function stepped(values, dur, { attr, type }) {
	const keep = values.map((v, i) => i === 0 || v !== values[i - 1]);
	if (keep.filter(Boolean).length === 1) return '';
	const vals = values.filter((_, i) => keep[i]).join(';');
	const times = values
		.map((_, i) => (i / values.length).toFixed(4))
		.filter((_, i) => keep[i])
		.join(';');
	const tag = type
		? `animateTransform attributeName="transform" type="${type}"`
		: `animate attributeName="${attr}"`;
	return `<${tag} calcMode="discrete" values="${vals}" keyTimes="${times}" dur="${n(dur)}s" repeatCount="indefinite"/>`;
}

function pieces(s, r, anim = {}) {
	const dot = (d, fill, a = {}) =>
		`<g transform="translate(${n(d[0])} ${n(d[1])})">${a.move ?? ''}<circle r="${r}" fill="${fill}" opacity="${d[2]}">${a.show ?? ''}</circle></g>`;
	return [
		`<g opacity="${s.fade}">${anim.fade ?? ''}`,
		...s.dots.map((d, i) => dot(d, COLORS.pink, anim.dots?.[i])),
		dot(s.backup, COLORS.chalk, anim.backup),
		'</g>',
	].join('');
}

function draw(f, L) {
	L.boxes.forEach((b) => f.box(b));
	f.arrow(L.cable, { heads: 'none' });
	f.raw(
		L.wideLines
			.map(
				([a, b]) =>
					`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${COLORS.chalk}" stroke-width="12" stroke-linecap="round" opacity="0.35"/>`,
			)
			.join(''),
	);
	L.notes.forEach(([x, y, t]) => f.note(x, y, t, { size: 14 }));
	const loop = T_HOLD + HOLD + FADE + 1 / FPS;
	const frames = Array.from({ length: Math.ceil(loop * FPS - 1e-9) }, (_, i) =>
		stateAt(i / FPS, L),
	);
	const dur = frames.length / FPS;
	const over = (pick, opts) => stepped(frames.map(pick), dur, opts);
	const motion = (pick) => ({
		move: over((s) => `${n(pick(s)[0])} ${n(pick(s)[1])}`, { type: 'translate' }),
		show: over((s) => pick(s)[2], { attr: 'opacity' }),
	});
	const anim = {
		fade: over((s) => n(s.fade), { attr: 'opacity' }),
		dots: Array.from({ length: DOTS }, (_, i) => motion((s) => s.dots[i])),
		backup: motion((s) => s.backup),
	};
	f.raw(`<g class="anim-live">${pieces(frames[0], L.r, anim)}</g>`);
	f.raw(`<g class="anim-still" display="none">${pieces(stateAt(T_HOLD, L), L.r)}</g>`);
}

export const desktop = {
	height: 360,
	draw(f) {
		draw(f, {
			r: 6,
			boxes: [
				{
					x: 24,
					y: 24,
					w: 260,
					h: 64,
					label: 'UniFi 1G switch',
					sub: 'NAS, Wi-Fi, internet',
					logo: 'ubiquiti',
					size: 15,
					subSize: 13,
				},
				{
					x: 104,
					y: 268,
					w: 240,
					h: 56,
					label: 'MikroTik CRS317',
					sub: '10G switch',
					logo: 'mikrotik',
					size: 15,
					subSize: 13,
				},
				{ x: 352, y: 24, w: 132, h: 52, label: 'prxbox1', logo: 'proxmox', size: 15 },
				{ x: 492, y: 24, w: 132, h: 52, label: 'prxbox2', logo: 'proxmox', size: 15 },
			],
			sources: [
				[70, 80],
				[150, 80],
				[240, 80],
			],
			entry: [154, 104],
			queue: [-16, 0],
			cable: [
				[154, 104],
				[154, 266],
			],
			wideLines: [
				[
					[418, 84],
					[418, 296],
				],
				[
					[558, 84],
					[558, 296],
				],
				[
					[346, 296],
					[558, 296],
				],
			],
			wide: [
				[418, 84],
				[418, 296],
				[558, 296],
				[558, 84],
			],
			notes: [
				[166, 190, '1G: the whole house'],
				[450, 190, '2×10G each'],
			],
		});
	},
};

export const phone = {
	height: 560,
	draw(f) {
		draw(f, {
			r: 6,
			boxes: [
				{
					x: 20,
					y: 20,
					w: 320,
					h: 64,
					label: 'UniFi 1G switch',
					sub: 'NAS, Wi-Fi, internet',
					logo: 'ubiquiti',
					size: 14,
					subSize: 13,
				},
				{
					x: 20,
					y: 270,
					w: 320,
					h: 56,
					label: 'MikroTik CRS317',
					sub: '10G switch',
					logo: 'mikrotik',
					size: 14,
					subSize: 13,
				},
				{ x: 20, y: 470, w: 140, h: 52, label: 'prxbox1', logo: 'proxmox', size: 14 },
				{ x: 200, y: 470, w: 140, h: 52, label: 'prxbox2', logo: 'proxmox', size: 14 },
			],
			sources: [
				[90, 76],
				[180, 76],
				[270, 76],
			],
			entry: [180, 100],
			queue: [-16, 0],
			cable: [
				[180, 100],
				[180, 268],
			],
			wideLines: [
				[
					[90, 328],
					[90, 468],
				],
				[
					[270, 328],
					[270, 468],
				],
			],
			wide: [
				[90, 468],
				[90, 340],
				[270, 340],
				[270, 468],
			],
			notes: [
				[194, 190, '1G: the whole house'],
				[104, 404, '2×10G each'],
			],
		});
	},
};
