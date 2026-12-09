export const alt =
	'My two paths to root, each a chain of settings that looked harmless alone. Path one: a cheap smart plug, on the same flat network as my servers, which let root log in over SSH with a password, so a hacked plug could guess its way to root on a host. That path now breaks at SSH: keys only. Path two: a media server open to the internet, running in a privileged container, so one bug in it was root on its host. That path now breaks at the container: it runs unprivileged.';

const PATHS = [
	{
		label: 'Path one',
		hops: [
			{ label: 'smart plug', sub: "can't patch it", icon: 'plug' },
			{ label: 'flat network', sub: ['beside', 'the servers'], icon: 'network' },
			{ label: 'SSH', sub: ['took root', 'passwords'], icon: 'key-round' },
			{ label: 'root', sub: 'on a host', icon: 'skull', kind: 'pink' },
		],
		fix: ['now:', 'keys only'],
	},
	{
		label: 'Path two',
		hops: [
			{ label: 'internet', sub: 'anyone', icon: 'globe' },
			{ label: 'media server', sub: 'open to it', icon: 'film' },
			{ label: 'privileged', sub: 'container', icon: 'package' },
			{ label: 'root', sub: 'on its host', icon: 'skull', kind: 'pink' },
		],
		fix: ['now:', 'unprivileged'],
	},
];

export const desktop = {
	height: 500,
	draw(f) {
		const w = 132;
		const h = 110;
		const xs = [16, 172, 328, 484];
		PATHS.forEach((path, p) => {
			const gy = 30 + p * 240;
			f.group({ x: 8, y: gy, w: 624, h: 210, label: path.label });
			const by = gy + 24;
			path.hops.forEach((hop, i) => {
				f.box({
					x: xs[i],
					y: by,
					w,
					h,
					kind: hop.kind ?? 'chalk',
					size: 15,
					subSize: 13,
					stack: true,
					...hop,
				});
				if (i < 3)
					f.arrow([
						[xs[i] + w + 2, by + h / 2],
						[xs[i + 1] - 2, by + h / 2],
					]);
			});
			const bx = xs[2] + w / 2;
			f.handwrite(bx + 74, gy + 176, path.fix[0], { anchor: 'start', size: 17 });
			f.handwrite(bx + 74, gy + 198, path.fix[1], {
				anchor: 'start',
				size: 17,
				arrow: [[bx + 68, gy + 180], [bx + 4, by + h + 6], 0.2],
			});
		});
	},
};

export const phone = {
	height: 920,
	draw(f) {
		const w = 168;
		const h = 76;
		const step = 100;
		PATHS.forEach((path, p) => {
			const gy = 30 + p * 450;
			f.group({ x: 8, y: gy, w: 344, h: 420, label: path.label });
			path.hops.forEach((hop, i) => {
				const y = gy + 24 + i * step;
				f.box({ x: 20, y, w, h, kind: hop.kind ?? 'chalk', size: 15, subSize: 13, ...hop });
				if (i < 3)
					f.arrow([
						[20 + w / 2, y + h + 2],
						[20 + w / 2, y + step - 2],
					]);
			});
			const by = gy + 24 + 2 * step + h / 2;
			f.handwrite(230, by - 6, path.fix[0], { anchor: 'start', size: 17 });
			f.handwrite(230, by + 16, path.fix[1], {
				anchor: 'start',
				size: 17,
				arrow: [[224, by + 2], [20 + w + 4, by + 2], 0],
			});
		});
	},
};
