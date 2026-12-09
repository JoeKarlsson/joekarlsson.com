import { part } from './_parts.mjs';

export const alt =
	'A real-time data streaming architecture built around one real-time data platform: events go into it directly and through an event bus, which also feeds a transactional database, and the platform serves user-facing applications, machine-learning models and operational automation and sends data on to a data warehouse.';

// The platform box is taller than the rest to fit its name and what it combines
const PLATFORM_H = 108;

export const desktop = {
	height: 376,
	draw(f) {
		part(f, 'userApps', 8, 8, 196);
		part(f, 'models', 222, 8, 196);
		part(f, 'automation', 436, 8, 196);
		part(f, 'platform', 204, 148, 232, PLATFORM_H);
		part(f, 'warehouse', 470, 148, 162);
		part(f, 'events', 8, 148, 112);
		part(f, 'bus', 40, 276, 140);
		part(f, 'transactional', 222, 276, 196);
		f.arrow([
			[300, 146],
			[300, 120],
			[106, 120],
			[106, 94],
		]);
		f.arrow([
			[320, 146],
			[320, 94],
		]);
		f.arrow([
			[340, 146],
			[340, 120],
			[534, 120],
			[534, 94],
		]);
		f.arrow([
			[438, 190],
			[468, 190],
		]);
		f.arrow([
			[122, 180],
			[202, 180],
		]);
		f.arrow([
			[64, 234],
			[64, 274],
		]);
		f.arrow([
			[182, 300],
			[194, 300],
			[194, 230],
			[202, 230],
		]);
		f.arrow([
			[182, 330],
			[220, 330],
		]);
	},
};

export const phone = {
	height: 624,
	draw(f) {
		part(f, 'events', 16, 16, 156);
		part(f, 'bus', 188, 16, 156);
		part(f, 'platform', 60, 136, 240, PLATFORM_H);
		part(f, 'warehouse', 16, 280, 156);
		part(f, 'transactional', 188, 280, 156);
		part(f, 'userApps', 16, 404, 156);
		part(f, 'models', 188, 404, 156);
		part(f, 'automation', 100, 524, 160);
		f.arrow([
			[174, 58],
			[186, 58],
		]);
		f.arrow([
			[94, 102],
			[94, 134],
		]);
		f.arrow([
			[230, 102],
			[230, 134],
		]);
		f.arrow([
			[300, 102],
			[300, 118],
			[352, 118],
			[352, 322],
			[346, 322],
		]);
		f.arrow([
			[120, 246],
			[120, 278],
		]);
		f.arrow([
			[180, 246],
			[180, 386],
			[94, 386],
			[94, 402],
		]);
		f.arrow([
			[180, 246],
			[180, 386],
			[266, 386],
			[266, 402],
		]);
		f.arrow([
			[180, 246],
			[180, 522],
		]);
	},
};
