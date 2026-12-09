export const alt =
	'How my public traffic is meant to flow: from the internet through one Cloudflare tunnel into one reverse proxy, then to the apps. CrowdSec reads the reverse proxy’s logs and bans scanners. Two old standby tunnels, now deleted, went from the internet straight to their apps and around the proxy, so nothing watched or banned anyone who came in that way.';

const sizes = { size: 15, subSize: 13 };
const phoneSizes = { size: 15, subSize: 14 };

export const desktop = {
	height: 470,
	draw(f) {
		f.box({ x: 220, y: 16, w: 200, h: 50, label: 'Internet', icon: 'globe', size: 15 });
		f.arrow([
			[320, 68],
			[320, 104],
		]);
		f.box({
			x: 210,
			y: 106,
			w: 220,
			h: 60,
			label: 'Cloudflare tunnel',
			sub: 'no open ports at home',
			logo: 'cloudflare',
			...sizes,
		});
		f.arrow([
			[320, 168],
			[320, 204],
		]);
		f.box({
			x: 210,
			y: 206,
			w: 220,
			h: 60,
			kind: 'pink',
			label: 'Reverse proxy',
			sub: 'the one front door',
			icon: 'door-open',
			...sizes,
		});
		f.arrow([
			[208, 236],
			[180, 236],
		]);
		f.note(194, 226, 'logs', { anchor: 'middle', size: 13 });
		f.box({
			x: 16,
			y: 206,
			w: 162,
			h: 60,
			label: 'CrowdSec',
			sub: 'bans scanners',
			logo: 'crowdsec',
			...sizes,
		});
		f.arrow([
			[320, 268],
			[320, 322],
		]);
		f.group({ x: 140, y: 324, w: 360, h: 78, label: 'The apps' });
		[156, 272, 388].forEach((x) =>
			f.box({ x, y: 344, w: 96, h: 44, label: 'app', icon: 'app-window', size: 14 }),
		);
		f.box({
			x: 478,
			y: 106,
			w: 146,
			h: 60,
			kind: 'dashed',
			label: '2 old tunnels',
			sub: 'now deleted',
			size: 14,
			subSize: 13,
		});
		f.arrow(
			[
				[422, 41],
				[551, 41],
				[551, 104],
			],
			{ dashed: true },
		);
		f.arrow(
			[
				[551, 168],
				[551, 364],
				[502, 364],
			],
			{ dashed: true },
		);
		f.handwrite(628, 432, 'around the proxy: nothing', { anchor: 'end', size: 17 });
		f.handwrite(628, 454, 'watched or banned this way', {
			anchor: 'end',
			size: 17,
			arrow: [[590, 414], [558, 300], -0.3],
		});
	},
};

export const phone = {
	height: 520,
	draw(f) {
		f.box({ x: 16, y: 16, w: 200, h: 48, label: 'Internet', icon: 'globe', size: 15 });
		f.arrow([
			[116, 66],
			[116, 94],
		]);
		f.box({
			x: 16,
			y: 96,
			w: 220,
			h: 60,
			label: 'Cloudflare tunnel',
			sub: 'no open ports',
			logo: 'cloudflare',
			...phoneSizes,
		});
		f.arrow([
			[116, 158],
			[116, 186],
		]);
		f.box({
			x: 16,
			y: 188,
			w: 220,
			h: 78,
			kind: 'pink',
			label: 'Reverse proxy',
			sub: ['CrowdSec reads its', 'logs, bans scanners'],
			icon: 'door-open',
			...phoneSizes,
		});
		f.arrow([
			[116, 268],
			[116, 310],
		]);
		f.group({ x: 8, y: 312, w: 344, h: 74, label: 'The apps' });
		[20, 112, 204].forEach((x) =>
			f.box({ x, y: 330, w: 80, h: 44, label: 'app', icon: 'app-window', size: 14 }),
		);
		f.box({
			x: 262,
			y: 96,
			w: 88,
			h: 78,
			kind: 'dashed',
			label: ['2 old', 'tunnels'],
			sub: 'deleted',
			size: 14,
			subSize: 14,
		});
		f.arrow(
			[
				[218, 40],
				[306, 40],
				[306, 94],
			],
			{ dashed: true },
		);
		f.arrow(
			[
				[306, 176],
				[306, 352],
				[286, 352],
			],
			{ dashed: true },
		);
		f.handwrite(180, 440, 'The old tunnels went around the', { anchor: 'middle', size: 17 });
		f.handwrite(180, 464, 'proxy, so nothing watched or', { anchor: 'middle', size: 17 });
		f.handwrite(180, 488, 'banned anyone who came that way.', {
			anchor: 'middle',
			size: 17,
			arrow: [[338, 424], [314, 270], 0.2],
		});
	},
};
