// An animated figure: the agent's request reaches Claude Sonnet through the LLM Gateway,
// Sonnet is down, and the Priority Failover rule sends the same request on to Claude Haiku,
// whose answer comes back to the unchanged agent. SMIL stepped at 12 fps like
// doom-mcp-server/go-to-walk.mjs; reduced motion and pause show the finished frame
// (.anim-live and .anim-still in src/styles/motion.css).
import { COLORS } from '../draw.mjs';

export const alt =
	'The agent sends a request with its virtual key to Connect AI’s LLM Gateway, which runs a Priority Failover rule. The gateway passes it to Claude Sonnet, which is unavailable, so the same request bounces back and goes to Claude Haiku. Haiku’s answer returns through the gateway to the agent, which kept the same request and the same key.';

const FPS = 12;
const HOLD_END = 10.0; // the finished frame stays up long enough to read the closing line
const RESET = 0.5;
const n = (v) => Math.round(v * 10) / 10;

/** Where a dot is after travelling fraction u of a polyline. */
function along(pts, u) {
	const legs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
	let left = legs.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, u));
	for (let i = 0; i < legs.length; i++) {
		if (left <= legs[i]) {
			const k = legs[i] ? left / legs[i] : 0;
			return [
				pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
				pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
			];
		}
		left -= legs[i];
	}
	return pts.at(-1);
}

/** The dot's trips: [start, end, path, 'request' | 'reply']. Between trips it's inside a box and hidden. */
function trips(L) {
	const back = (p) => [...p].reverse();
	return [
		[0.5, 1.0, L.toGateway, 'request'],
		[1.2, 1.9, L.toSonnet, 'request'],
		[2.4, 3.1, back(L.toSonnet), 'request'],
		[3.3, 4.0, L.toHaiku, 'request'],
		[4.4, 5.1, back(L.toHaiku), 'reply'],
		[5.3, 5.8, back(L.toGateway), 'reply'],
	];
}

function stateAt(t, L) {
	const trip = trips(L).find(([a, b]) => t >= a && t < b);
	const dot = trip ? along(trip[2], (t - trip[0]) / (trip[1] - trip[0])) : null;
	const fade = t > HOLD_END ? 1 - Math.min(1, (t - HOLD_END) / RESET) : 1;
	return {
		dot: dot ? `${n(dot[0])} ${n(dot[1])}` : `${L.toGateway[0][0]} ${L.toGateway[0][1]}`,
		dotOn: dot ? 1 : 0,
		dotColor: trip?.[3] === 'reply' ? COLORS.chalk : COLORS.pink,
		down: t >= 1.9 ? 1 : 0,
		downLabel: t >= 2.0 ? 1 : 0,
		haiku: t >= 4.0 ? 1 : 0,
		done: t >= 5.9 ? 1 : 0,
		fade: n(fade),
	};
}

/** One SMIL animation stepping through a value per drawing; nothing when it never changes. */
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

const SANS = "var(--font-hanken-grotesk, 'Hanken Grotesk'), Arial, sans-serif";
const label = (x, y, text, size, anchor, fill) =>
	`<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="${fill}">${text}</text>`;

/** The moving pieces at one state: the live layer starts here, the still layer stays here. */
function pieces(L, s, anim = {}) {
	const { sonnet: b, haiku: h } = L;
	// The cross covers the logo only, so the name under it stays readable
	const top = b.y + 5;
	const bottom = b.y + b.h * 0.42;
	const half = (bottom - top) * 1.1;
	const mid = b.x + b.w / 2;
	const cross = `M${mid - half} ${top} L${mid + half} ${bottom} M${mid + half} ${top} L${mid - half} ${bottom}`;
	return [
		`<g opacity="${s.fade}">${anim.fade ?? ''}`,
		// An ink edge under the pink cross: pink alone is 2.3:1 on the light box
		`<g opacity="${s.down}">${anim.down ?? ''}<path d="${cross}" fill="none" stroke="${COLORS.ink}" stroke-width="9" stroke-linecap="round"/><path d="${cross}" fill="none" stroke="${COLORS.pink}" stroke-width="5" stroke-linecap="round"/></g>`,
		`<g opacity="${s.downLabel}">${anim.downLabel ?? ''}${label(b.x + b.w / 2, L.downY, 'unavailable', L.size, 'middle', COLORS.pink)}</g>`,
		`<rect x="${h.x - 6}" y="${h.y - 6}" width="${h.w + 12}" height="${h.h + 12}" rx="6" fill="none" stroke="${COLORS.pink}" stroke-width="3" opacity="${s.haiku}">${anim.haiku ?? ''}</rect>`,
		`<g opacity="${s.done}">${anim.done ?? ''}${L.closing.map(([x, y, text, anchor]) => label(x, y, text, L.size + 1, anchor, COLORS.paper)).join('')}</g>`,
		`<g transform="translate(${s.dot})">${anim.move ?? ''}<circle r="${L.dot}" fill="${s.dotColor}" stroke="${COLORS.ink}" stroke-width="2" opacity="${s.dotOn}">${anim.dotOn ?? ''}${anim.dotColor ?? ''}</circle></g>`,
		'</g>',
	].join('');
}

function failover(f, L) {
	f.box({ ...L.agent, label: 'Agent', icon: 'bot', stack: L.stack });
	f.box({
		...L.gateway,
		kind: 'pink',
		label: 'LLM Gateway',
		sub: 'Priority Failover',
		icon: 'route',
	});
	f.box({ ...L.sonnet, kind: 'chalk', label: 'Claude Sonnet', logo: 'claude', stack: L.stack });
	f.box({ ...L.haiku, kind: 'chalk', label: 'Claude Haiku', logo: 'claude', stack: L.stack });
	f.arrow(L.toGateway, { heads: 'both' });
	f.note(...L.keyNote, 'virtual key');
	f.arrow(L.toSonnet, { heads: 'both' });
	f.note(...L.firstNote, 'first', { anchor: L.noteAnchor[0] });
	f.arrow(L.toHaiku, { heads: 'both', dashed: true });
	f.note(...L.thenNote, 'if it’s down', { anchor: L.noteAnchor[1] });

	// On the frame grid, with one fully faded drawing before the loop starts again
	const loop = Math.ceil((HOLD_END + RESET) * FPS) / FPS + 1 / FPS;
	const frames = Array.from({ length: Math.round(loop * FPS) }, (_, i) => stateAt(i / FPS, L));
	const dur = frames.length / FPS;
	const over = (pick, opts) => stepped(frames.map(pick), dur, opts);
	const anim = {
		move: over((s) => s.dot, { type: 'translate' }),
		dotOn: over((s) => s.dotOn, { attr: 'opacity' }),
		dotColor: over((s) => s.dotColor, { attr: 'fill' }),
		down: over((s) => s.down, { attr: 'opacity' }),
		downLabel: over((s) => s.downLabel, { attr: 'opacity' }),
		haiku: over((s) => s.haiku, { attr: 'opacity' }),
		done: over((s) => s.done, { attr: 'opacity' }),
		fade: over((s) => s.fade, { attr: 'opacity' }),
	};
	f.raw(`<g class="anim-live">${pieces(L, frames[0], anim)}</g>`);
	f.raw(`<g class="anim-still" display="none">${pieces(L, stateAt(HOLD_END - 0.1, L))}</g>`);
}

export const desktop = {
	height: 340,
	draw(f) {
		failover(f, {
			agent: { x: 16, y: 116, w: 88, h: 80 },
			gateway: { x: 204, y: 110, w: 216, h: 92 },
			sonnet: { x: 468, y: 24, w: 156, h: 84 },
			haiku: { x: 468, y: 212, w: 156, h: 84 },
			toGateway: [
				[106, 156],
				[202, 156],
			],
			toSonnet: [
				[422, 136],
				[444, 136],
				[444, 66],
				[466, 66],
			],
			toHaiku: [
				[422, 176],
				[444, 176],
				[444, 254],
				[466, 254],
			],
			keyNote: [114, 141],
			firstNote: [438, 100],
			thenNote: [438, 222],
			noteAnchor: ['end', 'end'],
			stack: true,
			downY: 128,
			closing: [
				[20, 292, 'Same request, same key.', 'start'],
				[20, 316, 'Haiku answers.', 'start'],
			],
			size: 15,
			dot: 7,
		});
	},
};

export const phone = {
	height: 446,
	draw(f) {
		failover(f, {
			agent: { x: 120, y: 8, w: 120, h: 80 },
			gateway: { x: 64, y: 116, w: 232, h: 84 },
			sonnet: { x: 12, y: 262, w: 164, h: 84 },
			haiku: { x: 184, y: 262, w: 164, h: 84 },
			toGateway: [
				[180, 90],
				[180, 114],
			],
			toSonnet: [
				[130, 202],
				[130, 230],
				[94, 230],
				[94, 260],
			],
			toHaiku: [
				[230, 202],
				[230, 230],
				[266, 230],
				[266, 260],
			],
			keyNote: [190, 106],
			firstNote: [24, 220],
			thenNote: [346, 220],
			noteAnchor: ['start', 'end'],
			stack: true,
			downY: 368,
			closing: [
				[180, 404, 'Same request, same key.', 'middle'],
				[180, 428, 'Haiku answers.', 'middle'],
			],
			size: 15,
			dot: 6,
		});
	},
};
