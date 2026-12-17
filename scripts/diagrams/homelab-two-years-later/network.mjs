export const alt =
	'The home network: the internet comes in through a fiber ONT in bridge mode to the UniFi Cloud Gateway Ultra (router, firewall, DHCP and WiFi controller), which plugs into the UniFi US24 1G switch. The US24 connects the Synology NAS (2x1G), the three access points, the iDRACs, IoT devices and cameras, and links to the MikroTik CRS317 10G switch over one 1G uplink. The MikroTik connects prxbox1 and prxbox2 over 2x10G LACP each. Four VLANs: default LAN, which reaches everything; guest with internet, DNS and speakers; IoT with Home Assistant, DNS, the music server and internet; and cameras with Frigate, Home Assistant and DNS.';

const VLANS = [
	['Default LAN', 'everything'],
	['Guest', 'internet, DNS, speakers'],
	['IoT', 'Home Assistant, DNS, music, internet'],
	['Cameras', 'Frigate, Home Assistant, DNS'],
];

/** The four VLANs as a list: name and what each can reach. */
function vlans(f, { x, y, w, stacked }) {
	const rowH = stacked ? 40 : 30;
	f.group({ x, y, w, h: 24 + VLANS.length * rowH, label: 'VLANs' });
	VLANS.forEach(([name, reach], i) => {
		const rowY = y + 24 + i * rowH;
		f.text(x + 14, rowY, name, { size: 14, anchor: 'start', weight: 700 });
		if (stacked) f.note(x + 14, rowY + 18, reach, { size: 13 });
		else f.note(x + 140, rowY, reach, { size: 13 });
	});
}

const SPINE = [
	{ y: 16, h: 50, label: 'Internet', icon: 'globe' },
	{ y: 92, h: 50, label: 'Fiber ONT', sub: 'bridge mode', icon: 'router' },
	{
		y: 168,
		h: 60,
		label: 'Cloud Gateway Ultra',
		sub: 'router, firewall, DHCP, WiFi',
		logo: 'ubiquiti',
	},
	{ y: 254, h: 56, label: 'UniFi 1G switch', sub: '24 ports, 1G only', logo: 'ubiquiti' },
];

export const desktop = {
	height: 800,
	draw(f) {
		SPINE.forEach((s, i) => {
			f.box({ x: 170, w: 300, size: 15, subSize: 13, ...s });
			if (i < SPINE.length - 1)
				f.arrow(
					[
						[320, s.y + s.h + 2],
						[320, SPINE[i + 1].y - 2],
					],
					{ heads: 'both' },
				);
		});
		// Devices on the 1G switch, to the left.
		f.group({ x: 16, y: 352, w: 250, h: 150, label: 'On the 1G switch' });
		f.box({
			x: 28,
			y: 372,
			w: 108,
			h: 84,
			label: 'NAS',
			sub: '2×1G',
			logo: 'synology',
			size: 14,
			subSize: 13,
			stack: true,
		});
		f.box({
			x: 146,
			y: 372,
			w: 108,
			h: 84,
			label: '3 APs',
			logo: 'ubiquiti',
			size: 14,
			stack: true,
		});
		f.note(28, 480, 'and every other device', { size: 13 });
		f.arrow(
			[
				[260, 312],
				[260, 332],
				[220, 332],
				[220, 350],
			],
			{ heads: 'both' },
		);
		// The one 1G uplink down to the MikroTik.
		f.arrow(
			[
				[400, 312],
				[400, 410],
			],
			{ heads: 'both' },
		);
		f.box({
			x: 300,
			y: 412,
			w: 200,
			h: 56,
			label: 'MikroTik CRS317',
			sub: '10G switch',
			logo: 'mikrotik',
			kind: 'pink',
			size: 15,
			subSize: 13,
		});
		[
			{ x: 300, label: 'prxbox1' },
			{ x: 456, label: 'prxbox2' },
		].forEach((r) => {
			f.arrow(
				[
					[400, 470],
					[400, 494],
					[r.x + 72, 494],
					[r.x + 72, 540],
				],
				{ heads: 'both' },
			);
			f.box({ x: r.x, y: 542, w: 144, h: 52, label: r.label, logo: 'proxmox', size: 15 });
		});
		f.note(392, 520, '2×10G each', { size: 13 });
		f.handwrite(420, 352, 'one cable for', { size: 19 });
		f.handwrite(420, 376, 'the whole house', { size: 19, arrow: [[416, 366], [404, 360], -0.3] });
		vlans(f, { x: 16, y: 640, w: 608 });
	},
};

export const phone = {
	height: 1010,
	draw(f) {
		SPINE.forEach((s, i) => {
			f.box({ x: 30, w: 300, size: 14, subSize: 13, ...s });
			if (i < SPINE.length - 1)
				f.arrow(
					[
						[180, s.y + s.h + 2],
						[180, SPINE[i + 1].y - 2],
					],
					{ heads: 'both' },
				);
		});
		// The one 1G uplink straight down to the MikroTik.
		f.arrow(
			[
				[180, 312],
				[180, 398],
			],
			{ heads: 'both' },
		);
		f.handwrite(196, 340, 'one cable for', { size: 18 });
		f.handwrite(196, 364, 'the whole house', { size: 18, arrow: [[192, 352], [184, 348], -0.3] });
		f.box({
			x: 30,
			y: 400,
			w: 300,
			h: 56,
			label: 'MikroTik CRS317',
			sub: '10G switch',
			logo: 'mikrotik',
			kind: 'pink',
			size: 14,
			subSize: 13,
		});
		[40, 190].forEach((x, i) => {
			f.arrow(
				[
					[180, 458],
					[180, 478],
					[x + 65, 478],
					[x + 65, 506],
				],
				{ heads: 'both' },
			);
			f.box({ x, y: 508, w: 130, h: 52, label: `prxbox${i + 1}`, logo: 'proxmox', size: 14 });
		});
		f.note(40, 586, 'Each server: 2×10G to the MikroTik', { size: 13 });
		// Everything else hangs off the 1G switch: routed down the left edge.
		f.arrow(
			[
				[28, 282],
				[12, 282],
				[12, 700],
				[26, 700],
			],
			{ heads: 'both' },
		);
		f.group({ x: 28, y: 630, w: 320, h: 150, label: 'On the 1G switch' });
		f.box({
			x: 40,
			y: 650,
			w: 142,
			h: 84,
			label: 'NAS',
			sub: '2×1G',
			logo: 'synology',
			size: 14,
			subSize: 13,
			stack: true,
		});
		f.box({
			x: 194,
			y: 650,
			w: 142,
			h: 84,
			label: '3 APs',
			logo: 'ubiquiti',
			size: 14,
			stack: true,
		});
		f.note(40, 758, 'and every other device', { size: 13 });
		vlans(f, { x: 8, y: 820, w: 344, stacked: true });
	},
};
