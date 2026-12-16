export const alt =
	"Watching gadgets from the network: your gadgets (the TV, speakers and plugs) can't run security apps, but your router sees all their traffic. Intrusion prevention rules match that traffic against known attacks, and a match becomes an alert where you already look.";

export const desktop = {
	height: 300,
	draw(f) {
		f.box({
			x: 20,
			y: 30,
			w: 280,
			h: 84,
			kind: 'dashed',
			label: 'Your gadgets',
			sub: "can't run security apps",
			icon: 'tv',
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
			label: 'Your router',
			sub: 'sees all their traffic',
			icon: 'router',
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
			label: 'IPS rules',
			sub: 'match it to known attacks',
			icon: 'shield-alert',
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
			label: 'An alert',
			sub: 'where you already look',
			icon: 'bell',
			size: 15,
		});
	},
};

export const phone = {
	height: 460,
	draw(f) {
		const steps = [
			['dashed', 'Your gadgets', "can't run security apps", 'tv'],
			['chalk', 'Your router', 'sees all their traffic', 'router'],
			['chalk', 'IPS rules', 'match it to known attacks', 'shield-alert'],
			['pink', 'An alert', 'where you already look', 'bell'],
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
