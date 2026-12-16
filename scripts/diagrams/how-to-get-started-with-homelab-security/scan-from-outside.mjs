export const alt =
	'Scanning your home from outside: bots already sweep every address on the internet, including your home’s public IP. Connect a laptop to your phone’s hotspot so it reaches your home the same way they do, then scan your public IP. nmap lists the open ports it finds there: the services the bots can reach too. Anything you didn’t expect is your first fix.';

export const desktop = {
	height: 380,
	draw(f) {
		f.box({
			x: 220,
			y: 20,
			w: 240,
			h: 70,
			kind: 'dashed',
			label: 'Scanner bots',
			sub: 'sweep every address',
			icon: 'bot',
			size: 15,
		});
		f.arrow([
			[340, 94],
			[340, 136],
		]);
		f.box({
			x: 20,
			y: 140,
			w: 190,
			h: 84,
			kind: 'chalk',
			label: 'Your laptop',
			sub: 'on a phone hotspot',
			icon: 'laptop',
			size: 15,
			stack: true,
		});
		f.arrow([
			[214, 182],
			[256, 182],
		]);
		f.box({
			x: 260,
			y: 140,
			w: 160,
			h: 84,
			kind: 'outline',
			label: 'The internet',
			icon: 'globe',
			size: 15,
			stack: true,
		});
		f.arrow([
			[424, 182],
			[456, 182],
		]);
		f.box({
			x: 460,
			y: 140,
			w: 160,
			h: 84,
			kind: 'chalk',
			label: 'Your public IP',
			icon: 'router',
			size: 15,
			stack: true,
		});
		f.arrow([
			[540, 228],
			[540, 276],
		]);
		f.box({
			x: 340,
			y: 280,
			w: 280,
			h: 76,
			kind: 'pink',
			label: 'Open ports nmap finds',
			sub: 'bots can reach these too',
			icon: 'door-open',
			size: 15,
		});
	},
};

export const phone = {
	height: 620,
	draw(f) {
		f.box({
			x: 20,
			y: 20,
			w: 320,
			h: 70,
			kind: 'dashed',
			label: 'Scanner bots',
			sub: 'sweep every address',
			icon: 'bot',
			size: 15,
		});
		f.arrow([
			[180, 94],
			[180, 136],
		]);
		f.box({
			x: 20,
			y: 140,
			w: 320,
			h: 70,
			kind: 'chalk',
			label: 'Your laptop',
			sub: 'on a phone hotspot',
			icon: 'laptop',
			size: 15,
		});
		f.arrow([
			[180, 214],
			[180, 256],
		]);
		f.box({
			x: 20,
			y: 260,
			w: 320,
			h: 64,
			kind: 'outline',
			label: 'The internet',
			icon: 'globe',
			size: 15,
		});
		f.arrow([
			[180, 328],
			[180, 370],
		]);
		f.box({
			x: 20,
			y: 374,
			w: 320,
			h: 64,
			kind: 'chalk',
			label: 'Your public IP',
			icon: 'router',
			size: 15,
		});
		f.arrow([
			[180, 442],
			[180, 500],
		]);
		f.box({
			x: 20,
			y: 504,
			w: 320,
			h: 76,
			kind: 'pink',
			label: 'Open ports nmap finds',
			sub: 'bots can reach these too',
			icon: 'door-open',
			size: 15,
		});
	},
};
