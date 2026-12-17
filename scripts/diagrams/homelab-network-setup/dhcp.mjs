export const alt =
	'Why a server needs a DHCP reservation. Without one, the router can give the Plex server a new address when it reconnects, and Home Assistant, still pointing at the old address, can no longer find it. With a reservation, the router gives Plex the same address every time, so Home Assistant always finds it.';

const ROWS = [
	{
		label: 'Without a reservation',
		plex: 'address changes',
		ha: "can't find Plex",
		dashed: true,
	},
	{ label: 'With a reservation', plex: 'same address', ha: 'always finds it', dashed: false },
];

function parts(row) {
	return [
		{ label: 'Router', sub: 'hands out addresses', icon: 'router' },
		{ label: 'Plex server', sub: row.plex, logo: 'plex' },
		{
			label: 'Home Assistant',
			sub: row.ha,
			logo: 'homeassistant',
			kind: row.dashed ? 'dashed' : 'outline',
		},
	];
}

const TOP = 30;
const ROW = 160;
const GROUP_H = 128;

export const desktop = {
	height: TOP + ROWS.length * ROW - (ROW - GROUP_H) + 16,
	draw(f) {
		ROWS.forEach((row, i) => {
			const y = TOP + i * ROW;
			f.group({ x: 16, y, w: 608, h: GROUP_H, label: row.label });
			const w = 170;
			const xs = [36, 235, 434];
			parts(row).forEach((b, j) => {
				f.box({ x: xs[j], y: y + 26, w, h: 86, size: 15, subSize: 13, stack: true, ...b });
			});
			f.arrow([
				[xs[0] + w + 3, y + 69],
				[xs[1] - 3, y + 69],
			]);
			f.arrow(
				[
					[xs[2] - 3, y + 69],
					[xs[1] + w + 3, y + 69],
				],
				{ heads: 'both', dashed: row.dashed },
			);
		});
	},
};

const BOX_H = 62;
const BOX_GAP = 22;
const PHONE_GROUP_H = 34 + 3 * BOX_H + 2 * BOX_GAP + 14;

export const phone = {
	height: TOP + ROWS.length * (PHONE_GROUP_H + 28) - 12,
	draw(f) {
		ROWS.forEach((row, i) => {
			const y = TOP + i * (PHONE_GROUP_H + 28);
			f.group({ x: 12, y, w: 336, h: PHONE_GROUP_H, label: row.label });
			parts(row).forEach((b, j) => {
				const by = y + 34 + j * (BOX_H + BOX_GAP);
				f.box({ x: 36, y: by, w: 288, h: BOX_H, size: 14, subSize: 13, ...b });
				if (j < 2)
					f.arrow(
						[
							[180, by + BOX_H + 3],
							[180, by + BOX_H + BOX_GAP - 3],
						],
						j === 1 ? { heads: 'both', dashed: row.dashed } : undefined,
					);
			});
		});
	},
};
