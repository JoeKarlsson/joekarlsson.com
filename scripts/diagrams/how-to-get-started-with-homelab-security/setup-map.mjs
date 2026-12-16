export const alt =
	'How my homelab security setup connects, in three columns. What watches: Wazuh agents on the servers, the router logs and IPS, Suricata reading a copy of the traffic, OpenCanary as a fake NAS tripwire, health checks (Prometheus, Loki, Gatus, Healthchecks) and scanners (nuclei, Trivy, testssl). Where it collects: the agents, router and Suricata feed Wazuh; the tripwire and health checks feed Alertmanager; the scanners feed a daily report. What happens: CrowdSec bans scanners it sees in the reverse proxy’s logs, and attackers Wazuh flags; Alertmanager emails me and has Home Assistant push to my phone, and a device that touches the tripwire is moved onto an empty network through UniFi on its own, with a Release button on the push; the daily report lands in email.';

const H = 84;
const GAP = 16;
const rowY = (i) => 56 + i * (H + GAP);
const COL = [20, 230, 440];
const W = 180;

/** A box with its logo or icon stacked over the name and a plain-words line. */
function part(f, col, y, h, label, sub, mark, kind = 'chalk') {
	const isLogo = ['wazuh', 'ubiquiti', 'prometheus', 'homeassistant', 'crowdsec'].includes(mark);
	f.box({
		x: COL[col],
		y,
		w: W,
		h,
		kind,
		label,
		sub,
		size: 15,
		stack: true,
		...(isLogo ? { logo: mark } : { icon: mark }),
	});
}

const right = (col) => COL[col] + W + 4;
const left = (col) => COL[col] - 4;

export const desktop = {
	height: 736,
	draw(f) {
		f.group({ x: 12, y: 40, w: 196, h: 644, label: 'What watches' });
		f.group({ x: 222, y: 40, w: 196, h: 644, label: 'Where it collects' });
		f.group({ x: 432, y: 40, w: 196, h: 644, label: 'What happens' });

		part(f, 0, rowY(0), H, 'Agents', 'on each server', 'wazuh');
		part(f, 0, rowY(1), H, 'Router', 'its logs and IPS', 'ubiquiti');
		part(f, 0, rowY(2), H, 'Suricata', 'watches traffic', 'scan-eye');
		part(f, 0, rowY(3), H, 'OpenCanary', 'a fake NAS tripwire', 'bird');
		part(f, 0, rowY(4), H, 'Health checks', 'is everything up?', 'prometheus');
		part(f, 0, rowY(5), H + 20, 'Scanners', ['nuclei, Trivy,', 'testssl'], 'radar');

		part(
			f,
			1,
			rowY(0),
			H * 3 + GAP * 2,
			'Wazuh',
			['collects security', 'alerts, decides', 'what is serious'],
			'wazuh',
			'pink',
		);
		part(f, 1, rowY(3), H * 2 + GAP, 'Alertmanager', ['decides what', 'pages me'], 'bell', 'pink');
		part(f, 1, rowY(5), H + 20, 'Daily report', 'never a page', 'file-text', 'outline');

		part(
			f,
			2,
			rowY(0),
			H + 20,
			'CrowdSec',
			['bans scanners from', 'proxy logs + Wazuh'],
			'crowdsec',
		);
		part(
			f,
			2,
			rowY(1) + 20,
			H + 24,
			'Quarantine',
			['UniFi moves the', 'device on its own'],
			'shield-alert',
		);
		part(f, 2, rowY(3), H, 'Home Assistant', 'push to my phone', 'homeassistant');
		part(f, 2, rowY(4) + 28, 136, 'Email', ['alerts and the', 'daily report'], 'mail', 'chalk');

		const across = (fromCol, y) =>
			f.arrow([
				[right(fromCol), y],
				[left(fromCol + 1), y],
			]);
		for (let i = 0; i < 3; i++) across(0, rowY(i) + H / 2);
		across(0, rowY(3) + H / 2);
		across(0, rowY(4) + H / 2);
		across(0, rowY(5) + (H + 20) / 2);
		across(1, rowY(0) + H / 2);
		across(1, rowY(3) + H / 2);
		across(1, rowY(4) + H / 2);
		across(1, rowY(5) + (H + 20) / 2);
		// The tap on the push is what moves the device
		f.arrow([
			[COL[2] + W / 2, rowY(3) - 4],
			[COL[2] + W / 2, rowY(1) + 20 + H + 28],
		]);
	},
};

const PW = 320;
const PX = 20;

export const phone = {
	height: 1120,
	draw(f) {
		f.group({ x: 12, y: 40, w: 336, h: 300, label: 'What watches' });
		const watch = [
			['Agents', 'on each server', 'wazuh'],
			['Router', 'logs and IPS', 'ubiquiti'],
			['Suricata', 'copy of traffic', 'scan-eye'],
			['OpenCanary', 'fake NAS', 'bird'],
			['Health checks', 'is it up?', 'prometheus'],
			['Scanners', 'known holes', 'radar'],
		];
		watch.forEach(([label, sub, mark], i) => {
			const isLogo = ['wazuh', 'ubiquiti', 'prometheus'].includes(mark);
			f.box({
				x: PX + (i % 2) * 165,
				y: 56 + Math.floor(i / 2) * 94,
				w: 155,
				h: 84,
				kind: 'chalk',
				label,
				sub,
				size: 14,
				stack: true,
				...(isLogo ? { logo: mark } : { icon: mark }),
			});
		});
		f.arrow([
			[180, 344],
			[180, 384],
		]);

		f.group({ x: 12, y: 410, w: 336, h: 290, label: 'Where it collects' });
		f.box({
			x: PX,
			y: 426,
			w: PW,
			h: 80,
			kind: 'pink',
			label: 'Wazuh',
			sub: 'agents, router, Suricata',
			logo: 'wazuh',
			size: 15,
		});
		f.box({
			x: PX,
			y: 516,
			w: PW,
			h: 80,
			kind: 'pink',
			label: 'Alertmanager',
			sub: 'tripwire, health checks',
			icon: 'bell',
			size: 15,
		});
		f.box({
			x: PX,
			y: 606,
			w: PW,
			h: 80,
			kind: 'outline',
			label: 'Daily report',
			sub: 'scanners; never a page',
			icon: 'file-text',
			size: 15,
		});
		f.arrow([
			[180, 704],
			[180, 744],
		]);

		f.group({ x: 12, y: 770, w: 336, h: 340, label: 'What happens' });
		const outcomes = [
			['CrowdSec bans scanners', 'from Wazuh + proxy logs', { logo: 'crowdsec' }],
			['Home Assistant push', 'from Alertmanager', { logo: 'homeassistant' }],
			['UniFi quarantines', 'Release from the push', { icon: 'shield-alert' }],
			['Email', 'Alertmanager + daily report', { icon: 'mail' }],
		];
		outcomes.forEach(([label, sub, mark], i) =>
			f.box({
				x: PX,
				y: 786 + i * 80,
				w: PW,
				h: 72,
				kind: 'chalk',
				label,
				sub,
				size: 15,
				subSize: 14,
				...mark,
			}),
		);
	},
};
