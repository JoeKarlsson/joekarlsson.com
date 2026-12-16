export const alt =
	'How Art Projector connects: the app runs on the Roku projector itself. The remote changes loops with its buttons, Home Assistant (optional) sends it commands over ECP on the local network, and the loops stream to it as MP4 files from somewhere on your network: a NAS, Immich or a laptop.';

const APP = {
	kind: 'pink',
	label: 'Art Projector',
	logo: 'roku',
	sub: 'on the projector',
};
const REMOTE = { kind: 'outline', label: 'The remote', sub: 'next loop, menu' };
const HA = {
	kind: 'dashed',
	label: 'Home Assistant',
	logo: 'homeassistant',
	sub: 'optional',
};
const NAS = { kind: 'chalk', label: 'NAS share', icon: 'hard-drive' };
const IMMICH = { kind: 'chalk', label: 'Immich', logo: 'immich' };
const LAPTOP = { kind: 'chalk', label: 'Laptop', icon: 'laptop' };

export const desktop = {
	height: 340,
	draw(f) {
		f.group({ x: 4, y: 214, w: 632, h: 116, label: 'Loops on your network' });
		f.box({ x: 4, y: 50, w: 170, h: 90, ...REMOTE });
		f.box({ x: 235, y: 30, w: 170, h: 130, stack: true, ...APP });
		f.box({ x: 466, y: 50, w: 170, h: 90, stack: true, ...HA });
		f.box({ x: 20, y: 248, w: 190, h: 66, ...NAS });
		f.box({ x: 225, y: 248, w: 190, h: 66, ...IMMICH });
		f.box({ x: 430, y: 248, w: 190, h: 66, ...LAPTOP });
		f.arrow(
			[
				[176, 95],
				[232, 95],
			],
			{ heads: 'end' },
		);
		f.note(204, 82, 'buttons', { anchor: 'middle' });
		f.arrow(
			[
				[464, 95],
				[408, 95],
			],
			{ heads: 'end' },
		);
		f.note(436, 82, 'ECP', { anchor: 'middle' });
		f.arrow(
			[
				[320, 211],
				[320, 163],
			],
			{ heads: 'end' },
		);
		f.note(332, 192, 'streams MP4s', { anchor: 'start' });
	},
};

export const phone = {
	height: 660,
	draw(f) {
		f.box({ x: 8, y: 10, w: 150, h: 104, ...REMOTE });
		f.box({ x: 166, y: 10, w: 186, h: 104, stack: true, ...HA });
		f.box({ x: 70, y: 170, w: 220, h: 110, stack: true, ...APP });
		f.arrow(
			[
				[83, 116],
				[83, 140],
				[140, 140],
				[140, 167],
			],
			{ heads: 'end' },
		);
		f.arrow(
			[
				[259, 116],
				[259, 140],
				[220, 140],
				[220, 167],
			],
			{ heads: 'end' },
		);
		f.note(12, 162, 'buttons', { size: 15 });
		f.note(348, 162, 'ECP', { size: 15, anchor: 'end' });
		f.group({ x: 24, y: 350, w: 312, h: 300, label: 'Loops on your network' });
		f.box({ x: 44, y: 386, w: 272, h: 70, ...NAS });
		f.box({ x: 44, y: 476, w: 272, h: 70, ...IMMICH });
		f.box({ x: 44, y: 566, w: 272, h: 70, ...LAPTOP });
		f.arrow(
			[
				[270, 347],
				[270, 283],
			],
			{ heads: 'end' },
		);
		f.note(258, 320, 'streams MP4s', { size: 15, anchor: 'end' });
	},
};
