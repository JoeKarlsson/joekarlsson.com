/** Parts every figure in the Muse gadget post shares, so each is named the same way. */

export const GADGET = { kind: 'pink', label: 'Muse gadget', icon: 'mic' };
export const MUSE = { kind: 'chalk', label: 'Muse agent', logo: 'meta' };
export const CONNECT_AI = { kind: 'chalk', wordmark: 'connect-ai', sub: 'MCP server' };

/** An app as its logo with its name under it. */
export function app(f, mark, name, cx, y, size = 28) {
	f.logo(mark, cx - f.logoWidth(mark, size) / 2, y, size);
	f.text(cx, y + size + 4, name, { size: 14, weight: 600 });
}

/** Arrows fanning out of one point to each target centre; draw: seconds when they draw on. */
export function fan(f, [x, y], targets, midY, draw) {
	targets.forEach((cx) =>
		f.arrow(
			[
				[x, y],
				[x, midY],
				[cx, midY],
				[cx, midY + 20],
			],
			{ heads: 'both', draw },
		),
	);
}

/** Seconds between one step of a figure's build and the next, as in CData's originals. */
export const STEP = 0.6;
