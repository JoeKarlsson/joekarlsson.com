import { part } from './_parts.mjs';

export const alt =
	'A real-time data streaming architecture for user-facing analytics: users call a REST API that reads from both the real-time database and the transactional database, while an event bus feeds both databases and the real-time database syncs with a data warehouse.';

export const desktop = {
	height: 440,
	draw(f) {
		part(f, 'events', 8, 70, 112);
		part(f, 'bus', 144, 70, 132);
		part(f, 'realtime', 312, 16, 156);
		part(f, 'transactional', 312, 124, 156);
		part(f, 'warehouse', 520, 16, 112);
		part(f, 'api', 312, 232, 156);
		part(f, 'users', 312, 340, 156);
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
				[470, 40],
				[518, 40],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[390, 338],
			[390, 318],
		]);
		// The API reads both databases: analytics from one, users and auth from the other
		f.arrow(
			[
				[470, 262],
				[482, 262],
				[482, 180],
				[470, 180],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[470, 290],
				[494, 290],
				[494, 80],
				[470, 80],
			],
			{ heads: 'both' },
		);
	},
};

export const phone = {
	height: 584,
	draw(f) {
		part(f, 'events', 16, 16, 156);
		part(f, 'bus', 16, 124, 156);
		part(f, 'warehouse', 188, 124, 156);
		part(f, 'transactional', 16, 248, 156);
		part(f, 'realtime', 188, 248, 156);
		part(f, 'api', 16, 372, 328);
		part(f, 'users', 102, 484, 156);
		f.arrow([
			[94, 102],
			[94, 122],
		]);
		f.arrow([
			[94, 210],
			[94, 246],
		]);
		f.arrow([
			[174, 190],
			[180, 190],
			[180, 290],
			[186, 290],
		]);
		f.arrow(
			[
				[266, 210],
				[266, 246],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[94, 334],
				[94, 370],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[266, 334],
				[266, 370],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[180, 482],
			[180, 458],
		]);
	},
};
