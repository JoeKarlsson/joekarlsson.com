// The rules my network IDS (Suricata, ET Open rules) fired most in its first nine days, from
// Wazuh's Suricata alerts for the evening of Dec 7 to Dec 16, 2026 (25,835 in all). Gray rules
// are in the Dec 7-10 tuning passes' disable.conf or source suppressions (Suricata's provision).
// The two still on were traced by source and destination IP: IRC PING is a media app's web
// UI talking to an open browser tab, Basic Auth is Home Assistant and a script logging in to
// the AdGuard Pi's API over plain HTTP. The malware families
// (ET MALWARE, TROJAN, CNC, COINMINING, MOBILE_MALWARE) fired zero times in the same window.
import { COLORS } from '../draw.mjs';

const TOTAL = 25835;
const RULES = [
	['SURICATA HTTP unrecognized auth method', 2393, true],
	['ET INFO STUN Binding Request', 1914, true],
	['ET INFO STUN Binding Response', 1914, true],
	['ET CHAT IRC PING command', 1490, false, 'a media app talking to my browser'],
	['ET TA_ABUSED_SERVICES syncthing (mine)', 1292, true],
	['ET INFO External IP lookup (ipify.org)', 1236, true],
	[
		'ET INFO Outgoing Basic Auth, plain HTTP',
		1169,
		false,
		'Home Assistant logging in to my DNS box',
	],
	['SURICATA HTTP excessive header repetition', 1157, true],
];
const MALWARE = 'ET MALWARE / TROJAN / CNC / COINMINING / MOBILE_MALWARE';
const MAX = 2600;
const DIM = '#5a5a5a';
const fmt = (v) => v.toLocaleString('en-US');

export const alt = `Bar chart of the rules my network intrusion detection system fired most in its first nine days, Dec 7 to 16, 2026: ${fmt(TOTAL)} alerts in all. ${RULES.map(([name, n, muted, why]) => `${name}: ${fmt(n)}${muted ? ' (my own traffic, now ignored)' : ` (still on: ${why})`}`).join('. ')}. The malware rule families (${MALWARE}) fired zero times.`;

function chart(f, { nameX, x0, x1, top, step, phone }) {
	const X = (v) => x0 + ((x1 - x0) * v) / MAX;
	let y = top - step;
	let extra = 0;
	RULES.forEach(([name, n, muted, why]) => {
		y += step + extra;
		extra = why ? 26 : 0;
		const barY = phone ? y + 10 : y - 9;
		f.text(nameX, phone ? y : y + 5, name, {
			size: phone ? 13 : 14,
			anchor: 'start',
			font: 'mono',
			color: muted ? COLORS.muted : COLORS.paper,
		});
		f.raw(
			`<rect x="${x0}" y="${barY}" width="${X(n) - x0}" height="16" fill="${muted ? DIM : COLORS.paper}"/>`,
			'groups',
		);
		f.text(X(n) + 8, barY + 13, fmt(n), {
			size: 14,
			anchor: 'start',
			weight: 700,
			color: muted ? COLORS.muted : COLORS.paper,
		});
		if (why)
			f.text(nameX, barY + 32, `↑ ${why}`, { size: 13, anchor: 'start', color: COLORS.pink });
	});
	y += step + extra + (phone ? 30 : 10);
	const [head, tail] = MALWARE.split(' / COINMINING');
	if (phone)
		f.text(nameX, y - 18, `${head} /`, {
			size: 13,
			anchor: 'start',
			font: 'mono',
			weight: 700,
			color: COLORS.pink,
		});
	f.text(nameX, phone ? y : y + 5, phone ? `COINMINING${tail}` : MALWARE, {
		size: phone ? 13 : 14,
		anchor: 'start',
		font: 'mono',
		weight: 700,
		color: COLORS.pink,
	});
	f.text(phone ? nameX : x0, phone ? y + 26 : y + 5, '0', {
		size: 22,
		anchor: 'start',
		weight: 700,
		color: COLORS.pink,
	});
	return y;
}

export const desktop = {
	height: 530,
	draw(f) {
		f.heading(16, 34, `${fmt(TOTAL)} alerts in 9 days. Zero from malware rules.`, { size: 26 });
		f.note(
			16,
			62,
			'Top 8 rules, 12,565 alerts. Gray: my own traffic, now ignored. White: still on.',
			{
				size: 15,
			},
		);
		const y = chart(f, { nameX: 16, x0: 372, x1: 590, top: 112, step: 34 });
		f.note(16, y + 52, 'Suricata with the free ET Open rules, alerts from Wazuh, Dec 7-16, 2026.', {
			size: 13,
		});
	},
};

export const phone = {
	height: 700,
	draw(f) {
		f.heading(12, 30, `${fmt(TOTAL)} alerts in 9 days`, { size: 22 });
		f.heading(12, 58, 'Zero from malware rules', { size: 22 });
		f.note(12, 84, 'Gray: mine, now ignored. White: still on', { size: 14 });
		const y = chart(f, { nameX: 12, x0: 12, x1: 290, top: 120, step: 46, phone: true });
		f.note(12, y + 64, 'Suricata + ET Open rules, via Wazuh,', { size: 13 });
		f.note(12, y + 82, 'Dec 7-16, 2026.', { size: 13 });
	},
};
