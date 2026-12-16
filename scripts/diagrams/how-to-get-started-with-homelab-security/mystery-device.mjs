export const alt =
	'How I identified a mystery device: my network listed it only as a generic chip, and it had been there for years. Its signal on my Wi-Fi access points never moved, so it was stationary. It stayed online through a power outage, so it ran on batteries. That narrowed it down to my smart door lock.';

export const desktop = {
	height: 300,
	draw(f) {
		f.box({
			x: 20,
			y: 30,
			w: 280,
			h: 84,
			kind: 'dashed',
			label: 'Generic chip',
			sub: 'on my network for years',
			icon: 'circle-help',
			size: 15,
		});
		f.arrow([
			[304, 72],
			[336, 72],
		]);
		f.box({
			x: 340,
			y: 30,
			w: 280,
			h: 84,
			kind: 'chalk',
			label: 'Signal never moves',
			sub: 'so it stays in one place',
			icon: 'wifi',
			size: 15,
		});
		f.arrow([
			[480, 118],
			[480, 150],
			[160, 150],
			[160, 176],
		]);
		f.box({
			x: 20,
			y: 180,
			w: 280,
			h: 84,
			kind: 'chalk',
			label: 'On through an outage',
			sub: 'so it runs on batteries',
			icon: 'battery',
			size: 15,
		});
		f.arrow([
			[304, 222],
			[336, 222],
		]);
		f.box({
			x: 340,
			y: 180,
			w: 280,
			h: 84,
			kind: 'pink',
			label: 'My smart door lock',
			icon: 'lock',
			size: 15,
		});
	},
};

export const phone = {
	height: 460,
	draw(f) {
		const steps = [
			['dashed', 'Generic chip', 'on my network for years', 'circle-help'],
			['chalk', 'Signal never moves', 'so it stays in one place', 'wifi'],
			['chalk', 'On through an outage', 'so it runs on batteries', 'battery'],
			['pink', 'My smart door lock', undefined, 'lock'],
		];
		steps.forEach(([kind, label, sub, icon], i) => {
			const y = 20 + i * 110;
			f.box({ x: 20, y, w: 320, h: 76, kind, label, sub, icon, size: 15 });
			if (i < steps.length - 1)
				f.arrow([
					[180, y + 80],
					[180, y + 106],
				]);
		});
	},
};
