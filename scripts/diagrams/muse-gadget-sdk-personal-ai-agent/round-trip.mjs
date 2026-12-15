import { CONNECT_AI, GADGET, MUSE, STEP, app, fan } from './_parts.mjs';

export const alt =
	'One question makes one round trip. "What\'s on my plate before standup?" goes from the Muse gadget to the Muse agent, which makes an MCP tool call to Connect AI. Connect AI reads GitHub, Jira and Asana and returns rows, and the agent sends one short list back to the gadget\'s screen.';

const APPS = [
	['github', 'GitHub'],
	['jira', 'Jira'],
	['asana', 'Asana'],
];
// The question travels down to the apps, then each answer appears on its way back up
const at = (step) => 0.2 + step * STEP;

function trip(f, { cx, w, gap, size, centers }) {
	const x = cx - w / 2;
	f.appear(at(0), () => f.box({ x, y: 20, w, h: 66, sub: 'the answer shows here', ...GADGET }));
	f.appear(at(1), () => {
		f.arrow(
			[
				[cx, 88],
				[cx, 88 + gap],
			],
			{ heads: 'both', draw: at(1) },
		);
		f.note(cx + 16, 88 + gap / 2 - 10, '“What’s on my plate', { size });
		f.note(cx + 16, 88 + gap / 2 + 8, 'before standup?”', { size });
	});
	const museY = 90 + gap;
	f.appear(at(2), () => f.box({ x, y: museY, w, h: 66, ...MUSE }));
	f.appear(at(3), () => {
		f.arrow(
			[
				[cx, museY + 68],
				[cx, museY + 68 + gap * 0.7],
			],
			{ heads: 'both', draw: at(3) },
		);
		f.note(cx + 16, museY + 68 + gap * 0.35 - 6, 'MCP tool call', { size });
	});
	const caiY = museY + 70 + gap * 0.7;
	f.appear(at(4), () => f.box({ x, y: caiY, w, h: 76, ...CONNECT_AI }));
	const bottom = caiY + 78;
	f.appear(at(5), () => {
		fan(f, [cx, bottom], centers, bottom + 18, at(5));
		APPS.forEach(([mark, name], i) => app(f, mark, name, centers[i], bottom + 48));
	});
	f.appear(at(6.5), () =>
		f.note(cx + 16, museY + 68 + gap * 0.35 + 14, 'back: rows', { size, weight: 700 }),
	);
	f.appear(at(7.5), () =>
		f.note(cx + 16, 88 + gap / 2 + 30, 'back: one short list', { size, weight: 700 }),
	);
}

export const desktop = {
	height: 560,
	draw(f) {
		trip(f, { cx: 320, w: 260, gap: 110, size: 16, centers: [200, 320, 440] });
	},
};

export const phone = {
	height: 560,
	draw(f) {
		trip(f, { cx: 150, w: 260, gap: 110, size: 14, centers: [70, 150, 230] });
	},
};
