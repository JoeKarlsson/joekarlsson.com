// The parts every figure in this post shares, named the same way in each (style rule 10).
// The real-time database is pink: it's the part the post is about. Marks sit above the
// label so "Transactional" fits a column. Systems are chalk; people are outline.
const H = 84;

export const P = {
	events: { label: 'Events', icon: 'activity' },
	bus: { label: 'Event bus', logo: 'apachekafka' },
	realtime: { label: ['Real-time', 'database'], icon: 'zap', kind: 'pink' },
	transactional: { label: ['Transactional', 'database'], icon: 'database' },
	warehouse: { label: ['Data', 'warehouse'], icon: 'warehouse' },
	api: { label: 'REST API', icon: 'app-window' },
	users: { label: 'Users', icon: 'users', kind: 'outline' },
	inference: { label: ['Model', 'inference'], icon: 'sparkles' },
	training: { label: ['Model', 'training'], icon: 'brain-circuit' },
	automation: { label: ['Operational', 'automation'], icon: 'settings' },
	analysts: { label: ['Analysts and', 'reporting'], icon: 'user', kind: 'outline' },
	bi: { label: ['Business', 'Intelligence'], icon: 'chart-pie' },
	catalog: { label: 'Catalog / meta layer', icon: 'layers', stack: false },
	apps: { label: 'Apps' },
	platform: {
		label: ['Real-time', 'data platform'],
		sub: 'connectors · database · API',
		subSize: 14,
		icon: 'layers',
		kind: 'pink',
	},
	userApps: { label: ['User-facing', 'applications'], icon: 'app-window' },
	models: { label: ['Machine-learning', 'models'], icon: 'sparkles' },
};

/** A part at a place: f.box with the part's label, mark and kind, H tall unless told. */
export function part(f, name, x, y, w, h = H) {
	f.box({ x, y, w, h, size: 13, stack: true, kind: 'chalk', ...P[name] });
}
