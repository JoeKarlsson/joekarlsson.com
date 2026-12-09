import { part } from './_parts.mjs';

export const alt =
	'A basic real-time data streaming architecture: events flow into an event bus, which feeds both a real-time database and a transactional database, and the real-time database syncs with a data warehouse.';

export const desktop = {
	height: 224,
	draw(f) {
		part(f, 'events', 8, 70, 112);
		part(f, 'bus', 144, 70, 132);
		part(f, 'realtime', 312, 16, 156);
		part(f, 'transactional', 312, 124, 156);
		part(f, 'warehouse', 496, 16, 136);
		f.arrow([
			[122, 112],
			[142, 112],
		]);
		f.arrow([
			[278, 112],
			[294, 112],
			[294, 58],
			[310, 58],
		]);
		f.arrow([
			[278, 112],
			[294, 112],
			[294, 166],
			[310, 166],
		]);
		f.arrow(
			[
				[470, 58],
				[494, 58],
			],
			{ heads: 'both' },
		);
	},
};

export const phone = {
	height: 472,
	draw(f) {
		part(f, 'events', 102, 16, 156);
		part(f, 'bus', 102, 124, 156);
		part(f, 'realtime', 16, 248, 156);
		part(f, 'transactional', 188, 248, 156);
		part(f, 'warehouse', 16, 372, 156);
		f.arrow([
			[180, 102],
			[180, 122],
		]);
		f.arrow([
			[180, 210],
			[180, 228],
			[94, 228],
			[94, 246],
		]);
		f.arrow([
			[180, 210],
			[180, 228],
			[266, 228],
			[266, 246],
		]);
		f.arrow(
			[
				[94, 334],
				[94, 370],
			],
			{ heads: 'both' },
		);
	},
};
