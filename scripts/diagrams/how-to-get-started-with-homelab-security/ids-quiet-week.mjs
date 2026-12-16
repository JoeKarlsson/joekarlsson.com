// Daily Suricata alerts in Wazuh, Central time, from the first evening (Dec 7, 2026) through
// Dec 16. The tuning passes are the Suricata provision commits of Dec 7, 8 and 10 (disable.conf
// and source suppressions). Dec 15's jump is 1,462 ET CHAT IRC PING hits, traced by source and
// destination IP to a media app's web UI talking to a browser tab on Joe's laptop.
import { COLORS } from '../draw.mjs';

const DAYS = [
	[7, 9824],
	[8, 5570],
	[9, 4372],
	[10, 2510],
	[11, 517],
	[12, 85],
	[13, 236],
	[14, 754],
	[15, 1638],
	[16, 352],
];
const TUNED = [7, 8, 10];
const MAX = 10000;
const fmt = (v) => v.toLocaleString('en-US');
// On a phone, ten value labels don't fit over ten columns: only the days the story names.
const PHONE_VALUES = [7, 12, 15];

export const alt = `Column chart of daily alerts from my network intrusion detection (Suricata, via Wazuh), Dec 7 to 16, 2026: ${DAYS.map(([d, n]) => `Dec ${d}: ${fmt(n)}`).join(', ')}. Tuning passes on Dec 7, 8 and 10 muted my own traffic, and alerts fell to 85 on Dec 12. The Dec 15 jump was 1,462 IRC PING alerts from a media app's page open in my browser.`;

function chart(f, { x0, x1, base, top, label, phone }) {
	const slot = (x1 - x0) / DAYS.length;
	const barW = slot * 0.62;
	const H = (n) => ((base - top) * n) / MAX;
	DAYS.forEach(([d, n], i) => {
		const cx = x0 + slot * (i + 0.5);
		const h = Math.max(H(n), 2);
		const spike = d === 15;
		f.raw(
			`<rect x="${cx - barW / 2}" y="${base - h}" width="${barW}" height="${h}" fill="${spike ? COLORS.pink : COLORS.paper}"/>`,
			'groups',
		);
		if (!phone || PHONE_VALUES.includes(d))
			f.text(cx, base - h - 8, fmt(n), {
				size: 13,
				weight: 700,
				color: spike ? COLORS.pink : COLORS.paper,
			});
		f.text(cx, base + 20, String(d), { size: label, color: COLORS.muted });
		if (TUNED.includes(d))
			f.raw(
				`<path d="M${cx - 6} ${base + 42} L${cx + 6} ${base + 42} L${cx} ${base + 32} Z" fill="${COLORS.muted}"/>`,
				'groups',
			);
	});
	f.text(x0, base + 20, 'Dec', { size: label, color: COLORS.muted, anchor: 'end' });
	return { slot, x: (d) => x0 + slot * (DAYS.findIndex(([day]) => day === d) + 0.5), H };
}

export const desktop = {
	height: 490,
	draw(f) {
		f.heading(16, 34, '9,824 alerts on day one. 85 by day six.', { size: 26 });
		f.note(16, 62, 'Daily alerts from my network IDS. Most of the early noise was me.', {
			size: 15,
		});
		const base = 370;
		const { x, H } = chart(f, { x0: 56, x1: 624, base, top: 120, label: 14 });
		const sx = x(15);
		f.note(sx - 150, base - H(1638) - 58, 'Dec 15: a media app open', {
			size: 13,
			color: COLORS.pink,
		});
		f.note(sx - 150, base - H(1638) - 40, 'in my browser (1,462 of these)', {
			size: 13,
			color: COLORS.pink,
		});
		f.note(16, base + 70, '▲ a tuning pass that muted my own traffic', { size: 13 });
		f.note(16, base + 90, 'Suricata with ET Open rules, alerts via Wazuh, Central time.', {
			size: 13,
		});
	},
};

export const phone = {
	height: 580,
	draw(f) {
		f.heading(12, 30, '9,824 alerts on day one', { size: 22 });
		f.heading(12, 58, '85 by day six', { size: 22 });
		f.note(12, 86, 'Daily alerts from my network IDS.', { size: 14 });
		f.note(12, 106, 'Most of the early noise was me.', { size: 14 });
		const base = 430;
		const { x, H } = chart(f, { x0: 30, x1: 350, base, top: 170, label: 13, phone: true });
		const sx = x(15);
		f.note(sx - 128, base - H(1638) - 66, 'Dec 15: a media app', { size: 13, color: COLORS.pink });
		f.note(sx - 128, base - H(1638) - 48, 'open in my browser', { size: 13, color: COLORS.pink });
		f.note(12, base + 70, '▲ a tuning pass, muting my own traffic', { size: 13 });
		f.note(12, base + 96, 'Suricata + ET Open rules, via Wazuh,', { size: 13 });
		f.note(12, base + 114, 'Dec 7-16, 2026, Central time.', { size: 13 });
	},
};
