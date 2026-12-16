export const alt =
	'My home networks and what each one can reach. The main network holds the servers, computers, Home Assistant and the DNS server, and it can reach every network below it. Gadgets such as the TV, speakers and plugs can reach Home Assistant, DNS, a few media apps and the internet. Cameras can reach the video recorder, Home Assistant and DNS. Visitors can reach the internet, DNS, the speakers and the printer. The server management cards let in only my admin machines. The quarantine network holds nothing until a device trips the alarm, and anything on it can reach DNS only.';

const NETS = [
	{
		name: 'IoT',
		device: 'Gadgets',
		sub: 'TV, speakers, plugs',
		icon: 'tv',
		reach: ['Home Assistant', 'DNS', 'media apps', 'internet'],
	},
	{
		name: 'Cameras',
		device: 'Cameras',
		sub: 'all of them',
		icon: 'cctv',
		reach: ['video recorder', 'Home Assistant', 'DNS'],
	},
	{
		name: 'Guest',
		device: 'Visitors',
		sub: 'their phones',
		icon: 'users',
		reach: ['internet', 'DNS', 'speakers', 'printer'],
	},
	{
		name: 'Management',
		device: 'Server cards',
		sub: 'remote control',
		icon: 'server-cog',
		reach: ['admin machines only'],
		verb: 'lets in:',
	},
	{
		name: 'Quarantine',
		device: 'Empty',
		sub: 'until an alarm',
		icon: 'shield-alert',
		reach: ['DNS only'],
		dashed: true,
	},
];

/** The chips that say what a network can reach, packed left to right from x. */
function chips(f, x, y, items, maxRight) {
	let cx = x;
	let cy = y;
	for (const t of items) {
		const w = Math.round(t.length * 8.2 + 28);
		if (cx + w > maxRight) {
			cx = x;
			cy += 40;
		}
		f.box({ x: cx, y: cy, w, h: 32, kind: 'ink', label: t, size: 14 });
		cx += w + 8;
	}
}

export const desktop = {
	height: 880,
	draw(f) {
		f.group({ x: 20, y: 40, w: 600, h: 120, label: 'Main network' });
		const main = [
			['Servers', 'server', false],
			['Computers', 'laptop', false],
			['Home Assistant', 'homeassistant', true],
			['DNS server', 'globe', false],
		];
		main.forEach(([label, mark, isLogo], i) =>
			f.box({
				x: 34 + i * 146,
				y: 56,
				w: 136,
				h: 84,
				kind: 'chalk',
				label,
				size: 14,
				stack: true,
				...(isLogo ? { logo: mark } : { icon: mark }),
			}),
		);
		f.note(34, 180, 'The main network can reach every network below');
		f.note(34, 201, '(Management: admin machines only).');
		f.note(34, 222, 'Each network below can reach only what its chips name:');
		NETS.forEach((net, i) => {
			const y = 256 + i * 122;
			f.group({ x: 20, y, w: 600, h: 92, label: net.name });
			f.box({
				x: 32,
				y: y + 16,
				w: 230,
				h: 60,
				kind: net.dashed ? 'dashed' : 'chalk',
				label: net.device,
				sub: net.sub,
				icon: net.icon,
				size: 14,
			});
			f.note(276, y + 29, net.verb ?? 'can reach:', { size: 14 });
			chips(f, 360, y + 8, net.reach, 612);
		});
	},
};

export const phone = {
	height: 1220,
	draw(f) {
		f.group({ x: 12, y: 40, w: 336, h: 200, label: 'Main network' });
		const main = [
			['Servers', 'server', false],
			['Computers', 'laptop', false],
			['Home Assistant', 'homeassistant', true],
			['DNS server', 'globe', false],
		];
		main.forEach(([label, mark, isLogo], i) =>
			f.box({
				x: 24 + (i % 2) * 160,
				y: 54 + Math.floor(i / 2) * 90,
				w: 152,
				h: 80,
				kind: 'chalk',
				label,
				size: 14,
				stack: true,
				...(isLogo ? { logo: mark } : { icon: mark }),
			}),
		);
		f.note(20, 266, 'Main reaches every network below');
		f.note(20, 286, '(Management: admin machines only).');
		f.note(20, 306, 'Each one below reaches only its chips:');
		NETS.forEach((net, i) => {
			const y = 340 + i * 174;
			f.group({ x: 12, y, w: 336, h: 146, label: net.name });
			f.box({
				x: 24,
				y: y + 10,
				w: 312,
				h: 48,
				kind: net.dashed ? 'dashed' : 'chalk',
				label: net.device,
				sub: net.sub,
				icon: net.icon,
				size: 14,
			});
			f.note(24, y + 87, net.verb ?? 'can reach:', { size: 14 });
			chips(f, 106, y + 66, net.reach, 340);
		});
	},
};
