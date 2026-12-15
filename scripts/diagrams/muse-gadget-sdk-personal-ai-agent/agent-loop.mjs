import { GADGET, STEP } from './_parts.mjs';

export const alt =
	"Customizing the firmware with a coding agent: you describe the change, the agent builds the UI in the desktop simulator, and the simulator's screenshots come back to you. Once you OK it, the agent flashes the Muse gadget and reads the serial log to confirm it boots.";

const YOU = { kind: 'outline', label: 'You', icon: 'user' };
const AGENT = { kind: 'chalk', label: 'Coding agent', icon: 'bot', sub: 'reads AGENTS.md' };
const SIM = { kind: 'chalk', label: 'Simulator', icon: 'monitor', sub: 'the real UI code' };

export const desktop = {
	height: 420,
	draw(f) {
		// Built like CData's original: you, the agent, the simulator loop, then the flash
		const at = (step) => 0.2 + step * STEP;
		f.appear(at(0), () => f.box({ x: 20, y: 160, w: 150, h: 66, ...YOU }));
		f.appear(at(1), () => f.box({ x: 240, y: 30, w: 200, h: 76, ...AGENT }));
		f.appear(at(2), () => {
			f.arrow(
				[
					[95, 158],
					[95, 68],
					[236, 68],
				],
				{ draw: at(2) },
			);
			f.note(30, 50, 'describe the change');
		});
		f.appear(at(3), () => f.box({ x: 240, y: 290, w: 200, h: 76, ...SIM }));
		f.appear(at(4), () => {
			f.arrow(
				[
					[340, 108],
					[340, 286],
				],
				{ draw: at(4) },
			);
			f.note(352, 200, 'build the UI');
		});
		f.appear(at(5), () => {
			f.arrow(
				[
					[236, 328],
					[95, 328],
					[95, 228],
				],
				{ dashed: true, draw: at(5) },
			);
			f.note(110, 350, 'screenshots');
		});
		f.appear(at(6), () =>
			f.box({ x: 470, y: 160, w: 166, h: 96, stack: true, sub: 'your build', ...GADGET }),
		);
		f.appear(at(7), () => {
			f.arrow(
				[
					[444, 68],
					[553, 68],
					[553, 156],
				],
				{ heads: 'both', draw: at(7) },
			);
			f.note(452, 50, 'flash, once you OK it');
		});
		f.appear(at(8), () => {
			f.note(545, 124, 'back: serial log,', { anchor: 'end' });
			f.note(545, 144, 'it boots', { anchor: 'end' });
		});
	},
};

export const phone = {
	height: 560,
	draw(f) {
		f.box({ x: 90, y: 20, w: 180, h: 60, ...YOU });
		f.arrow([
			[180, 82],
			[180, 128],
		]);
		f.note(194, 110, 'describe the change', { size: 14 });
		f.box({ x: 70, y: 130, w: 220, h: 76, ...AGENT });
		f.arrow([
			[180, 208],
			[180, 258],
		]);
		f.note(194, 238, 'build the UI', { size: 14 });
		f.box({ x: 70, y: 260, w: 220, h: 76, ...SIM });
		f.arrow(
			[
				[68, 298],
				[24, 298],
				[24, 50],
				[86, 50],
			],
			{ dashed: true },
		);
		f.note(32, 240, 'screenshots', { size: 14 });
		f.arrow(
			[
				[292, 168],
				[336, 168],
				[336, 450],
				[272, 450],
			],
			{ heads: 'both' },
		);
		f.note(326, 380, 'flash, once you OK it', { size: 14, anchor: 'end' });
		f.note(326, 398, 'back: serial log, it boots', { size: 14, anchor: 'end' });
		f.box({ x: 90, y: 420, w: 180, h: 66, sub: 'your build', ...GADGET });
	},
};
