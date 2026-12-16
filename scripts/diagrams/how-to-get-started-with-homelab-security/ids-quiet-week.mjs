// Daily Suricata alerts in Wazuh, Central time, from the first alert (7:37 PM, Dec 7, 2026) through
// the afternoon of Dec 16: both ends are part days. Dec 12 (85) was a Saturday, so the headline
// says where the count settled (a few hundred a day, Dec 11-14), not its lowest day. The tuning
// passes are the Suricata provision commits of Dec 7, 8 and 10: most switched noisy rules off
// everywhere (disable.conf), two were muted only for Joe's known devices. Dec 15's jump is 1,462
// ET CHAT IRC PING hits, traced by source and destination IP to a media app's web UI talking to
// a browser tab on Joe's laptop.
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
const PHONE_VALUES = [7, 15];

export const alt = `Column chart of daily alerts from my network intrusion detection (Suricata, via Wazuh), Dec 7 to 16, 2026: ${DAYS.map(([d, n]) => `Dec ${d}: ${fmt(n)}`).join(', ')}. Dec 7 counts only the first evening, from 7:37 PM, and Dec 16 only to the afternoon. Tuning passes on Dec 7, 8 and 10 switched noisy rules off and muted my own devices, and alerts settled to a few hundred a day. The Dec 15 jump was 1,462 IRC PING alerts, traced to a media app's page open in my browser.`;

function chart(f, { x0, x1, base, top, label, phone }) {
	const slot = (x1 - x0) / DAYS.length;
	const barW = slot * 0.62;
	const H = (n) => ((base - top) * n) / MAX;
	DAYS.forEach(([d, n], i) => {
		const cx = x0 + slot * (i + 0.5);
		const h = Math.max(H(n), 2);
		const spike = d === 15;
		f.raw(
			d === 16
				? `<rect x="${cx - barW / 2 + 1}" y="${base - h + 1}" width="${barW - 2}" height="${h - 1}" fill="none" stroke="${COLORS.paper}" stroke-width="2"/>`
				: `<rect x="${cx - barW / 2}" y="${base - h}" width="${barW}" height="${h}" fill="${spike ? COLORS.pink : COLORS.paper}"/>`,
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
		f.heading(16, 34, '9,824 alerts the first evening. Then a few hundred a day.', { size: 22 });
		f.note(16, 62, 'Daily alerts from my network IDS. Most of the early noise was my own setup.', {
			size: 15,
		});
		const base = 370;
		const { x, H } = chart(f, { x0: 56, x1: 624, base, top: 120, label: 14 });
		const sx = x(15);
		f.note(sx - 150, base - H(1638) - 58, 'Dec 15: a media app open', {
			size: 13,
			color: COLORS.pink,
		});
		f.note(sx - 150, base - H(1638) - 40, 'in my browser (1,462 of the 1,638)', {
			size: 13,
			color: COLORS.pink,
		});
		f.note(16, base + 70, '▲ tuning: noisy rules off, my own devices muted', { size: 13 });
		f.note(
			16,
			base + 90,
			'Suricata, ET Open rules, via Wazuh, Central time. Dec 7 and 16 are part days.',
			{
				size: 13,
			},
		);
	},
};

export const phone = {
	height: 600,
	draw(f) {
		f.heading(12, 30, '9,824 alerts the first evening', { size: 22 });
		f.heading(12, 58, 'Then a few hundred a day', { size: 22 });
		f.note(12, 86, 'Daily alerts from my network IDS.', { size: 14 });
		f.note(12, 106, 'Most of the early noise was my own setup.', { size: 14 });
		const base = 430;
		const { x, H } = chart(f, { x0: 30, x1: 350, base, top: 170, label: 13, phone: true });
		const sx = x(15);
		f.note(sx - 128, base - H(1638) - 84, 'Dec 15: a media app', { size: 13, color: COLORS.pink });
		f.note(sx - 128, base - H(1638) - 66, 'open in my browser', { size: 13, color: COLORS.pink });
		f.note(sx - 128, base - H(1638) - 48, '(1,462 of the 1,638)', { size: 13, color: COLORS.pink });
		f.note(12, base + 70, '▲ tuning: noisy rules off, my devices muted', { size: 13 });
		f.note(12, base + 96, 'Suricata + ET Open rules, via Wazuh,', { size: 13 });
		f.note(12, base + 114, 'Dec 7-16, 2026, Central time.', { size: 13 });
		f.note(12, base + 132, 'Dec 7 and 16 are part days.', { size: 13 });
	},
};
