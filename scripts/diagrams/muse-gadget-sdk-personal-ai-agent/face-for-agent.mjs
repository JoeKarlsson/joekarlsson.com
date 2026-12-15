import { CONNECT_AI, GADGET, MUSE, STEP, app, fan } from './_parts.mjs';

export const alt =
	'The Muse gadget sends a voice note or text to the Muse agent and shows the answer. The agent does the thinking: it reaches GitHub, Jira, Asana and Google Analytics through the Connect AI MCP server, and Instagram and Threads through its built-in Meta apps.';

const WORK = [
	['github', 'GitHub'],
	['jira', 'Jira'],
	['asana', 'Asana'],
	['googleanalytics', 'GA4'],
];
const META = [
	['instagram', 'Instagram'],
	['threads', 'Threads'],
];

export const desktop = {
	height: 520,
	draw(f) {
		// Built like CData's original: the gadget, the agent, then its Connect AI apps, then Meta's
		const at = (step) => 0.2 + step * STEP;
		f.appear(at(0), () => f.box({ x: 210, y: 24, w: 220, h: 66, sub: 'push to talk', ...GADGET }));
		f.appear(at(1), () => {
			f.arrow(
				[
					[320, 92],
					[320, 170],
				],
				{ heads: 'both', draw: at(1) },
			);
			f.note(336, 124, 'voice note or text');
			f.note(336, 144, 'back: the answer');
		});
		f.appear(at(2), () =>
			f.box({ x: 210, y: 172, w: 220, h: 66, sub: 'does the thinking', ...MUSE }),
		);

		f.appear(at(3), () => {
			f.arrow(
				[
					[290, 240],
					[290, 270],
					[170, 270],
					[170, 300],
				],
				{ heads: 'both', draw: at(3) },
			);
			f.note(70, 262, 'custom connector');
		});
		f.appear(at(4), () => f.box({ x: 30, y: 302, w: 280, h: 76, ...CONNECT_AI }));
		const work = [62, 132, 202, 272];
		f.appear(at(5), () => {
			fan(f, [170, 380], work, 398, at(5));
			WORK.forEach(([mark, name], i) => app(f, mark, name, work[i], 428));
		});

		f.appear(at(6), () => {
			f.arrow(
				[
					[350, 240],
					[350, 270],
					[490, 270],
					[490, 300],
				],
				{ heads: 'both', draw: at(6) },
			);
			f.note(506, 262, 'built in');
		});
		f.appear(at(7), () =>
			f.box({ x: 380, y: 302, w: 220, h: 76, kind: 'chalk', label: 'Meta apps', logo: 'meta' }),
		);
		const meta = [440, 540];
		f.appear(at(8), () => {
			fan(f, [490, 380], meta, 398, at(8));
			META.forEach(([mark, name], i) => app(f, mark, name, meta[i], 428));
		});
	},
};

export const phone = {
	height: 640,
	draw(f) {
		f.box({ x: 70, y: 20, w: 220, h: 66, sub: 'push to talk', ...GADGET });
		f.arrow(
			[
				[180, 88],
				[180, 164],
			],
			{ heads: 'both' },
		);
		f.note(196, 118, 'voice note or text', { size: 14 });
		f.note(196, 138, 'back: the answer', { size: 14 });
		f.box({ x: 70, y: 166, w: 220, h: 66, sub: 'does the thinking', ...MUSE });

		f.arrow(
			[
				[180, 234],
				[180, 270],
			],
			{ heads: 'both' },
		);
		f.note(196, 256, 'custom connector', { size: 14 });
		f.box({ x: 30, y: 272, w: 300, h: 76, ...CONNECT_AI });
		const work = [60, 140, 220, 300];
		fan(f, [180, 350], work, 366);
		WORK.forEach(([mark, name], i) => app(f, mark, name, work[i], 394));

		f.arrow(
			[
				[72, 210],
				[16, 210],
				[16, 520],
				[70, 520],
			],
			{ heads: 'both' },
		);
		f.note(26, 474, 'built in', { size: 14 });
		f.box({ x: 72, y: 486, w: 216, h: 68, kind: 'chalk', label: 'Meta apps', logo: 'meta' });
		const meta = [130, 230];
		fan(f, [180, 556], meta, 568);
		META.forEach(([mark, name], i) => app(f, mark, name, meta[i], 594, 24));
	},
};
