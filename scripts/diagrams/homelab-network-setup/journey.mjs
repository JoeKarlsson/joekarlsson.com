export const alt =
	'How my homelab network grew, in four stages. First, a modem and router rented from Comcast ran one network for every device. Second, a Pi-hole, a Plex server, my first server and then a rack joined, and a basic router of my own replaced the rented one, all still on one network. Third, the ISP box went into bridge mode behind a router that can do VLANs, a UniFi Cloud Gateway Ultra, and a managed switch split the house into trusted, IoT, guest and camera networks. Today there are six networks, three Wi-Fi access points and 10G between the two servers.';

const STAGES = [
	{
		label: '1. Rented from Comcast',
		boxes: [
			{ label: 'Comcast box', sub: 'modem, router, Wi-Fi', icon: 'router' },
			{ label: 'One network', sub: 'phones, laptops, TV', icon: 'laptop' },
		],
		chain: true,
	},
	{
		label: '2. Pi-hole, Plex, servers',
		boxes: [
			{ label: 'Basic router', sub: 'replaced the rented one', icon: 'router' },
			{ label: 'Still one network', sub: 'plus Pi-hole and servers', logo: 'pihole' },
		],
		chain: true,
	},
	{
		label: '3. A router with VLANs',
		boxes: [
			{ label: 'ISP box', sub: 'bridge mode', icon: 'router' },
			{ label: 'Gateway', sub: 'router, firewall', logo: 'ubiquiti' },
			{ label: 'Managed switch', sub: 'four networks', logo: 'ubiquiti' },
		],
		chain: true,
	},
	{
		label: '4. Today',
		boxes: [
			{ label: 'Six networks', sub: 'two added Dec 2026', icon: 'shield-check', kind: 'pink' },
			{ label: 'Three Wi-Fi APs', sub: 'one per floor', icon: 'wifi' },
			{ label: '10G', sub: 'between servers', logo: 'mikrotik' },
		],
		chain: false,
	},
];

const TOP = 30;
const ROW = 156;
const GROUP_H = 128;

export const desktop = {
	height: TOP + STAGES.length * ROW - (ROW - GROUP_H) + 44,
	draw(f) {
		STAGES.forEach((stage, i) => {
			const y = TOP + i * ROW;
			f.group({ x: 16, y, w: 608, h: GROUP_H, label: stage.label });
			const n = stage.boxes.length;
			const gap = 26;
			const w = Math.floor((560 - gap * (n - 1)) / n);
			stage.boxes.forEach((b, j) => {
				const x = 40 + j * (w + gap);
				f.box({ x, y: y + 26, w, h: 86, size: 15, subSize: 13, stack: true, ...b });
				if (stage.chain && j < n - 1)
					f.arrow([
						[x + w + 3, y + 69],
						[x + w + gap - 3, y + 69],
					]);
			});
		});
	},
};

const BOX_H = 62;
const BOX_GAP = 22;

function phoneStageHeight(stage) {
	const n = stage.boxes.length;
	return 34 + n * BOX_H + (n - 1) * BOX_GAP + 14;
}

export const phone = {
	height: TOP + STAGES.reduce((sum, s) => sum + phoneStageHeight(s) + 28, 0) + 16,
	draw(f) {
		let y = TOP;
		STAGES.forEach((stage) => {
			const h = phoneStageHeight(stage);
			f.group({ x: 12, y, w: 336, h, label: stage.label });
			stage.boxes.forEach((b, j) => {
				const by = y + 34 + j * (BOX_H + BOX_GAP);
				f.box({ x: 36, y: by, w: 288, h: BOX_H, size: 14, subSize: 13, ...b });
				if (stage.chain && j < stage.boxes.length - 1)
					f.arrow([
						[180, by + BOX_H + 3],
						[180, by + BOX_H + BOX_GAP - 3],
					]);
			});
			y += h + 28;
		});
	},
};
