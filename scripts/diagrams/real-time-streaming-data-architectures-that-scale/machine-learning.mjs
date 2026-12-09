import { part } from './_parts.mjs';

export const alt =
	'A real-time data streaming architecture for online machine learning, where the real-time database serves features to a model for inference and the data warehouse feeds model training.';

export const desktop = {
	height: 524,
	draw(f) {
		part(f, 'users', 276, 8, 160);
		part(f, 'api', 276, 112, 160);
		part(f, 'inference', 276, 216, 160);
		part(f, 'realtime', 276, 320, 160);
		part(f, 'transactional', 276, 424, 160);
		part(f, 'training', 468, 216, 164);
		part(f, 'warehouse', 468, 320, 164);
		part(f, 'events', 8, 372, 104);
		part(f, 'bus', 132, 372, 120);
		f.arrow([
			[114, 414],
			[130, 414],
		]);
		f.arrow([
			[254, 414],
			[264, 414],
			[264, 362],
			[274, 362],
		]);
		f.arrow([
			[254, 414],
			[264, 414],
			[264, 466],
			[274, 466],
		]);
		f.arrow(
			[
				[438, 376],
				[466, 376],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[550, 318],
			[550, 302],
		]);
		f.arrow([
			[466, 258],
			[452, 258],
			[452, 346],
			[438, 346],
		]);
		f.arrow([
			[356, 318],
			[356, 302],
		]);
		f.arrow([
			[356, 94],
			[356, 110],
		]);
		f.arrow(
			[
				[356, 198],
				[356, 214],
			],
			{ heads: 'both', dashed: true },
		);
	},
};

export const phone = {
	height: 716,
	draw(f) {
		part(f, 'events', 16, 16, 156);
		part(f, 'bus', 188, 16, 156);
		part(f, 'realtime', 16, 136, 156);
		part(f, 'transactional', 188, 136, 156);
		part(f, 'warehouse', 188, 256, 156);
		part(f, 'training', 188, 376, 156);
		part(f, 'inference', 16, 496, 156);
		part(f, 'api', 188, 496, 156);
		part(f, 'users', 188, 616, 156);
		f.arrow([
			[174, 58],
			[186, 58],
		]);
		f.arrow([
			[266, 102],
			[266, 134],
		]);
		f.arrow([
			[266, 102],
			[266, 118],
			[94, 118],
			[94, 134],
		]);
		f.arrow(
			[
				[174, 200],
				[180, 200],
				[180, 298],
				[186, 298],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[266, 342],
			[266, 374],
		]);
		f.arrow([
			[186, 418],
			[140, 418],
			[140, 222],
		]);
		f.arrow([
			[94, 222],
			[94, 494],
		]);
		f.arrow(
			[
				[174, 538],
				[186, 538],
			],
			{ heads: 'both', dashed: true },
		);
		f.arrow([
			[266, 614],
			[266, 582],
		]);
	},
};
