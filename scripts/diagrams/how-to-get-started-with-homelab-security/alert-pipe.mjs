export const alt =
	'The smallest alert setup: an uptime checker such as Uptime Kuma or Gatus asks each of your services whether it is up. When one stops answering, it emails you and tells Home Assistant, which sends a notification to your phone.';

export const desktop = {
	height: 380,
	draw(f) {
		f.box({
			x: 20,
			y: 40,
			w: 190,
			h: 84,
			kind: 'chalk',
			label: 'Your services',
			sub: 'sites, NAS, apps',
			icon: 'server',
			size: 15,
			stack: true,
		});
		f.arrow(
			[
				[214, 82],
				[256, 82],
			],
			{ heads: 'both' },
		);
		f.box({
			x: 260,
			y: 40,
			w: 360,
			h: 84,
			kind: 'pink',
			label: 'Uptime Kuma or Gatus',
			sub: 'asks each one: are you up?',
			logo: 'uptimekuma',
			size: 15,
		});
		f.arrow([
			[350, 128],
			[350, 196],
		]);
		f.note(362, 166, 'one stops answering');
		f.arrow([
			[560, 128],
			[560, 196],
		]);
		f.box({
			x: 260,
			y: 200,
			w: 200,
			h: 70,
			kind: 'chalk',
			label: 'Home Assistant',
			sub: 'its phone app',
			logo: 'homeassistant',
			size: 15,
		});
		f.box({
			x: 480,
			y: 200,
			w: 140,
			h: 70,
			kind: 'outline',
			label: 'Email',
			icon: 'mail',
			size: 15,
		});
		f.arrow([
			[360, 274],
			[360, 296],
		]);
		f.box({
			x: 260,
			y: 300,
			w: 200,
			h: 60,
			kind: 'outline',
			label: 'Your phone',
			icon: 'smartphone',
			size: 15,
		});
	},
};

export const phone = {
	height: 540,
	draw(f) {
		f.box({
			x: 20,
			y: 40,
			w: 320,
			h: 70,
			kind: 'chalk',
			label: 'Your services',
			sub: 'sites, NAS, apps',
			icon: 'server',
			size: 15,
		});
		f.arrow(
			[
				[180, 114],
				[180, 156],
			],
			{ heads: 'both' },
		);
		f.box({
			x: 20,
			y: 160,
			w: 320,
			h: 84,
			kind: 'pink',
			label: 'Uptime Kuma or Gatus',
			sub: 'asks each one: are you up?',
			logo: 'uptimekuma',
			size: 15,
		});
		f.arrow([
			[100, 248],
			[100, 316],
		]);
		f.arrow([
			[270, 248],
			[270, 316],
		]);
		f.note(112, 286, 'one stops answering');
		f.box({
			x: 20,
			y: 320,
			w: 170,
			h: 70,
			kind: 'chalk',
			label: 'Home Assistant',
			logo: 'homeassistant',
			size: 14,
			stack: true,
		});
		f.box({
			x: 210,
			y: 320,
			w: 130,
			h: 70,
			kind: 'outline',
			label: 'Email',
			icon: 'mail',
			size: 15,
		});
		f.arrow([
			[105, 394],
			[105, 436],
		]);
		f.box({
			x: 20,
			y: 440,
			w: 170,
			h: 60,
			kind: 'outline',
			label: 'Your phone',
			icon: 'smartphone',
			size: 15,
		});
	},
};
