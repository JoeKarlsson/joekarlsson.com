import { part } from './_parts.mjs';

export const alt =
	'A real-time data streaming architecture for operational intelligence and automation, running alongside a batch path from the data warehouse to business intelligence.';

export const desktop = {
	height: 556,
	draw(f) {
		part(f, 'automation', 276, 8, 170);
		part(f, 'analysts', 480, 8, 152);
		part(f, 'apps', 276, 112, 72, 36);
		part(f, 'api', 276, 168, 170);
		part(f, 'bi', 480, 168, 152);
		part(f, 'catalog', 276, 276, 356, 48);
		part(f, 'realtime', 276, 348, 170);
		part(f, 'warehouse', 480, 348, 152);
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
			[556, 94],
			[556, 166],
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
			[556, 254],
			[556, 274],
		]);
		f.arrow([
			[556, 326],
			[556, 346],
		]);
		f.arrow(
			[
				[448, 374],
				[478, 374],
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
	},
};

export const phone = {
	height: 696,
	draw(f) {
		// Mirrored from desktop so the API sits over the real-time database and BI over the warehouse
		part(f, 'analysts', 16, 16, 156);
		part(f, 'automation', 188, 16, 156);
		part(f, 'apps', 188, 120, 72, 36);
		part(f, 'bi', 16, 176, 156);
		part(f, 'api', 188, 176, 156);
		part(f, 'catalog', 16, 284, 328, 48);
		// Narrower than the other rows so the two-way arrow between them has room to read
		part(f, 'warehouse', 16, 356, 140);
		part(f, 'realtime', 204, 356, 140);
		part(f, 'events', 16, 476, 156);
		part(f, 'bus', 188, 476, 156);
		part(f, 'transactional', 188, 596, 156);
		f.arrow([
			[224, 102],
			[224, 118],
		]);
		f.arrow([
			[224, 158],
			[224, 174],
		]);
		f.arrow([
			[302, 102],
			[302, 174],
		]);
		f.arrow([
			[94, 102],
			[94, 174],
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
			[86, 334],
			[86, 354],
		]);
		f.arrow([
			[274, 334],
			[274, 354],
		]);
		f.arrow(
			[
				[158, 398],
				[202, 398],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[174, 518],
			[186, 518],
		]);
		f.arrow([
			[274, 474],
			[274, 442],
		]);
		f.arrow([
			[266, 562],
			[266, 594],
		]);
	},
};
