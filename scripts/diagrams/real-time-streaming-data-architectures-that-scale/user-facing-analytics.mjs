import { part } from './_parts.mjs';

export const alt =
	'A real-time data streaming architecture for user-facing analytics, where the application reads from both the real-time database and the transactional database.';

export const desktop = {
	height: 440,
	draw(f) {
		part(f, 'events', 8, 70, 112);
		part(f, 'bus', 144, 70, 132);
		part(f, 'realtime', 312, 16, 156);
		part(f, 'transactional', 312, 124, 156);
		part(f, 'warehouse', 504, 16, 128);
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
				[502, 40],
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
			{ heads: 'both', dashed: true },
		);
		f.arrow(
			[
				[470, 290],
				[494, 290],
				[494, 80],
				[470, 80],
			],
			{ heads: 'both', dashed: true },
		);
	},
};

export const phone = {
	height: 584,
	draw(f) {
		part(f, 'events', 102, 16, 156);
		part(f, 'bus', 102, 124, 156);
		part(f, 'realtime', 16, 248, 156);
		part(f, 'transactional', 188, 248, 156);
		part(f, 'warehouse', 16, 372, 156);
		part(f, 'api', 188, 372, 156);
		part(f, 'users', 188, 484, 156);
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
		f.arrow([
			[266, 482],
			[266, 458],
		]);
		f.arrow(
			[
				[266, 334],
				[266, 370],
			],
			{ heads: 'both', dashed: true },
		);
		f.arrow(
			[
				[186, 420],
				[180, 420],
				[180, 300],
				[174, 300],
			],
			{ heads: 'both', dashed: true },
		);
	},
};
