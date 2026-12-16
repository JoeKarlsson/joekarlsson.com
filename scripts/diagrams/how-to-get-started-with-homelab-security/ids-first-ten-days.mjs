// The rules my network IDS (Suricata, ET Open rules) fired most in its first ten days, from
// Wazuh's Suricata alerts for Dec 7-16, 2026 (25,835 in all). A rule whose last hit was before
// Dec 11 counts as muted: the Dec 8 and Dec 10 tuning passes disabled it. The malware families
// (ET MALWARE, TROJAN, CNC, COINMINING, MOBILE_MALWARE) fired zero times in the same window.
import { COLORS } from '../draw.mjs';

const TOTAL = 25835;
const RULES = [
	['SURICATA HTTP unrecognized auth method', 2393, true],
	['ET INFO STUN Binding Request', 1914, true],
	['ET INFO STUN Binding Response', 1914, true],
	['ET CHAT IRC PING command', 1490, false],
	['ET TA_ABUSED_SERVICES syncthing.net', 1292, true],
	['ET INFO External IP lookup (ipify.org)', 1236, true],
	['ET INFO Basic Auth over plain HTTP', 1169, false],
	['SURICATA HTTP excessive header repetition', 1157, true],
];
const MALWARE = 'ET MALWARE / TROJAN / CNC / COINMINING';
const MAX = 2600;
const DIM = '#5a5a5a';
const fmt = (v) => v.toLocaleString('en-US');

export const alt = `Bar chart of the rules my network intrusion detection system fired most in its first ten days, Dec 7 to 16, 2026: ${fmt(TOTAL)} alerts in all. ${RULES.map(([name, n, muted]) => `${name}: ${fmt(n)}${muted ? ' (muted after tuning)' : ' (still on)'}`).join('. ')}. The malware rule families (${MALWARE}) fired zero times.`;

function chart(f, { nameX, x0, x1, top, step, phone }) {
	const X = (v) => x0 + ((x1 - x0) * v) / MAX;
	RULES.forEach(([name, n, muted], i) => {
		const y = top + i * step;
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
	});
	const y = top + RULES.length * step + (phone ? 12 : 10);
	f.text(nameX, phone ? y : y + 5, MALWARE, {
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
	height: 470,
	draw(f) {
		f.heading(16, 34, `${fmt(TOTAL)} alerts in 10 days. Zero malware.`, { size: 26 });
		f.note(
			16,
			62,
			'What my network IDS fired most, its first ten days. Gray: muted after tuning.',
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
	height: 720,
	draw(f) {
		f.heading(12, 30, `${fmt(TOTAL)} alerts in 10 days`, { size: 22 });
		f.heading(12, 58, 'Zero malware', { size: 22 });
		f.note(12, 84, 'Gray: muted after tuning', { size: 14 });
		const y = chart(f, { nameX: 12, x0: 12, x1: 290, top: 120, step: 58, phone: true });
		f.note(12, y + 64, 'Suricata + ET Open rules, via Wazuh,', { size: 13 });
		f.note(12, y + 82, 'Dec 7-16, 2026.', { size: 13 });
	},
};
