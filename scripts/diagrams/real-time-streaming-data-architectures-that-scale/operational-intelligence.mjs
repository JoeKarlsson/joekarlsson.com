import { part } from './_parts.mjs';

export const alt =
	'A real-time data streaming architecture for operational intelligence and automation, running alongside a batch path from the data warehouse to business intelligence.';

export const desktop = {
	height: 556,
	draw(f) {
		part(f, 'automation', 276, 8, 170);
		part(f, 'analysts', 470, 8, 162);
		part(f, 'apps', 276, 112, 72, 36);
		part(f, 'api', 276, 168, 170);
		part(f, 'bi', 470, 168, 162);
		part(f, 'catalog', 276, 276, 356, 48);
		part(f, 'realtime', 276, 348, 170);
		part(f, 'warehouse', 470, 348, 162);
		part(f, 'events', 8, 456, 104);
		part(f, 'bus', 132, 456, 120);
		part(f, 'transactional', 276, 456, 170);
		f.arrow([
			[312, 94],
			[312, 110],
		]);
		f.arrow([
			[312, 150],
			[312, 166],
		]);
		f.arrow([
			[400, 94],
			[400, 166],
		]);
		f.arrow([
			[551, 94],
			[551, 166],
		]);
		f.arrow([
			[361, 254],
			[361, 274],
		]);
		f.arrow([
			[361, 326],
			[361, 346],
		]);
		f.arrow([
			[551, 254],
			[551, 274],
		]);
		f.arrow([
			[551, 326],
			[551, 346],
		]);
		f.arrow(
			[
				[448, 374],
				[468, 374],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[114, 498],
			[130, 498],
		]);
		f.arrow([
			[254, 498],
			[274, 498],
		]);
		f.arrow([
			[254, 480],
			[264, 480],
			[264, 390],
			[274, 390],
		]);
		f.arrow(
			[
				[458, 326],
				[458, 476],
				[448, 476],
			],
			{ heads: 'none', dashed: true },
		);
	},
};

export const phone = {
	height: 696,
	draw(f) {
		part(f, 'automation', 16, 16, 156);
		part(f, 'analysts', 188, 16, 156);
		part(f, 'apps', 16, 120, 72, 36);
		part(f, 'api', 16, 176, 156);
		part(f, 'bi', 188, 176, 156);
		part(f, 'catalog', 16, 284, 328, 48);
		part(f, 'realtime', 16, 356, 156);
		part(f, 'warehouse', 188, 356, 156);
		part(f, 'bus', 16, 476, 156);
		part(f, 'events', 188, 476, 156);
		part(f, 'transactional', 16, 596, 156);
		f.arrow([
			[52, 102],
			[52, 118],
		]);
		f.arrow([
			[52, 158],
			[52, 174],
		]);
		f.arrow([
			[130, 102],
			[130, 174],
		]);
		f.arrow([
			[266, 102],
			[266, 174],
		]);
		f.arrow([
			[94, 262],
			[94, 282],
		]);
		f.arrow([
			[266, 262],
			[266, 282],
		]);
		f.arrow([
			[94, 334],
			[94, 354],
		]);
		f.arrow([
			[266, 334],
			[266, 354],
		]);
		f.arrow(
			[
				[174, 398],
				[186, 398],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[186, 518],
			[174, 518],
		]);
		f.arrow([
			[94, 474],
			[94, 442],
		]);
		f.arrow([
			[94, 562],
			[94, 594],
		]);
		f.arrow(
			[
				[346, 308],
				[352, 308],
				[352, 638],
				[174, 638],
			],
			{ heads: 'none', dashed: true },
		);
	},
};
