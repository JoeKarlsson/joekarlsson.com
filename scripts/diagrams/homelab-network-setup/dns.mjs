export const alt =
	"How a Pi-hole blocks ads for the whole house. Every device asks the Pi-hole where a name lives. For a normal name like google.com, the Pi-hole asks an internet DNS server and passes the answer back. For an ad server's name, it answers with an address that leads nowhere, so the ad never loads.";

export const desktop = {
	height: 358,
	draw(f) {
		f.box({
			x: 20,
			y: 120,
			w: 160,
			h: 86,
			label: 'Every device',
			sub: 'phones, TV, laptops',
			icon: 'smartphone',
			size: 15,
			subSize: 13,
			stack: true,
		});
		f.box({
			x: 240,
			y: 120,
			w: 160,
			h: 86,
			label: 'Pi-hole',
			sub: 'on a Raspberry Pi',
			logo: 'pihole',
			kind: 'pink',
			size: 15,
			subSize: 13,
			stack: true,
		});
		f.box({
			x: 460,
			y: 30,
			w: 160,
			h: 86,
			label: 'Internet DNS',
			sub: 'normal names',
			icon: 'globe',
			size: 15,
			subSize: 13,
			stack: true,
		});
		f.box({
			x: 460,
			y: 210,
			w: 160,
			h: 86,
			label: 'Ad servers',
			sub: 'never reached',
			icon: 'circle-x',
			kind: 'dashed',
			size: 15,
			subSize: 13,
			stack: true,
		});
		f.arrow(
			[
				[183, 163],
				[237, 163],
			],
			{ heads: 'both' },
		);
		f.note(188, 150, 'name?', { size: 13 });
		f.arrow(
			[
				[320, 117],
				[320, 73],
				[457, 73],
			],
			{ heads: 'both' },
		);
		f.note(330, 62, 'google.com', { size: 13 });
		f.arrow(
			[
				[320, 209],
				[320, 253],
				[457, 253],
			],
			{ heads: 'none', dashed: true },
		);
		f.note(330, 242, 'ad name: 0.0.0.0', { size: 13 });
		f.handwrite(30, 260, 'ad names', { size: 18 });
		f.handwrite(30, 284, 'lead nowhere', { size: 18, arrow: [[176, 268], [312, 250], 0.2] });
	},
};

export const phone = {
	height: 490,
	draw(f) {
		f.box({
			x: 40,
			y: 20,
			w: 280,
			h: 62,
			label: 'Every device',
			sub: 'phones, TV, laptops',
			icon: 'smartphone',
			size: 14,
			subSize: 13,
		});
		f.arrow(
			[
				[180, 85],
				[180, 133],
			],
			{ heads: 'both' },
		);
		f.note(190, 114, 'name?', { size: 13 });
		f.box({
			x: 40,
			y: 136,
			w: 280,
			h: 62,
			label: 'Pi-hole',
			sub: 'on a Raspberry Pi',
			logo: 'pihole',
			kind: 'pink',
			size: 14,
			subSize: 13,
		});
		f.arrow(
			[
				[110, 201],
				[110, 283],
			],
			{ heads: 'both' },
		);
		f.note(118, 246, 'google.com', { size: 13 });
		f.arrow(
			[
				[250, 201],
				[250, 283],
			],
			{ heads: 'none', dashed: true },
		);
		f.box({
			x: 20,
			y: 286,
			w: 160,
			h: 86,
			label: 'Internet DNS',
			sub: 'normal names',
			icon: 'globe',
			size: 14,
			subSize: 13,
			stack: true,
		});
		f.box({
			x: 190,
			y: 286,
			w: 150,
			h: 86,
			label: 'Ad servers',
			sub: 'never reached',
			icon: 'circle-x',
			kind: 'dashed',
			size: 14,
			subSize: 13,
			stack: true,
		});
		f.note(258, 246, '0.0.0.0', { size: 13 });
		f.handwrite(150, 430, 'ad names', { size: 18 });
		f.handwrite(150, 454, 'lead nowhere', { size: 18, arrow: [[236, 420], [262, 376], 0.3] });
	},
};
