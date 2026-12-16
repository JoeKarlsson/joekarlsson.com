export const alt =
	'The quarantine loop. A device touches the OpenCanary tripwire, a fake backup NAS. Wazuh flags the touch and hands it to a short responder script, which asks UniFi to move that device onto the Quarantine network, where it can reach DNS and nothing else. No one has to be awake for that part. Then Home Assistant pushes it to my phone, and a Release button puts the device back if it was a false alarm.';

export const desktop = {
	height: 520,
	draw(f) {
		f.box({
			x: 20,
			y: 40,
			w: 180,
			h: 84,
			kind: 'chalk',
			label: 'OpenCanary',
			sub: 'a device touches it',
			icon: 'bird',
			size: 15,
			stack: true,
		});
		f.arrow([
			[204, 82],
			[226, 82],
		]);
		f.box({
			x: 230,
			y: 40,
			w: 180,
			h: 84,
			kind: 'chalk',
			label: 'Wazuh',
			sub: 'flags the touch',
			icon: 'radar',
			size: 15,
			stack: true,
		});
		f.arrow([
			[414, 82],
			[436, 82],
		]);
		f.box({
			x: 440,
			y: 40,
			w: 180,
			h: 84,
			kind: 'pink',
			label: 'Responder',
			sub: 'short Python script',
			logo: 'python',
			size: 15,
			stack: true,
		});
		f.arrow([
			[530, 128],
			[530, 176],
		]);
		f.box({
			x: 440,
			y: 180,
			w: 180,
			h: 84,
			kind: 'chalk',
			label: 'UniFi',
			sub: 'moves that device',
			logo: 'ubiquiti',
			size: 15,
			stack: true,
		});
		f.arrow([
			[436, 222],
			[414, 222],
		]);
		f.box({
			x: 230,
			y: 180,
			w: 180,
			h: 84,
			kind: 'dashed',
			label: 'Quarantine',
			sub: 'reaches DNS only',
			icon: 'shield-alert',
			size: 15,
			stack: true,
		});
		f.arrow([
			[320, 268],
			[320, 316],
		]);
		f.note(330, 297, 'then', { size: 13 });
		f.box({
			x: 230,
			y: 320,
			w: 180,
			h: 84,
			kind: 'chalk',
			label: 'Home Assistant',
			sub: 'push to my phone',
			logo: 'homeassistant',
			size: 15,
			stack: true,
		});
		f.arrow([
			[414, 362],
			[436, 362],
		]);
		f.box({
			x: 440,
			y: 320,
			w: 180,
			h: 84,
			kind: 'outline',
			label: 'Your phone',
			sub: 'Release if wrong',
			icon: 'smartphone',
			size: 15,
			stack: true,
		});
		f.handwrite(20, 452, 'Nobody has to be awake', {
			arrow: [[120, 432], [226, 250], -18],
		});
		f.handwrite(20, 476, 'until the push.');
	},
};

export const phone = {
	height: 900,
	draw(f) {
		const steps = [
			['OpenCanary', 'a device touches it', 'bird', 'chalk', false],
			['Wazuh', 'flags the touch', 'radar', 'chalk', false],
			['Responder', 'short Python script', 'python', 'pink', true],
			['UniFi', 'moves that device', 'ubiquiti', 'chalk', true],
			['Quarantine', 'reaches DNS only', 'shield-alert', 'dashed', false],
			['Home Assistant', 'push to my phone', 'homeassistant', 'chalk', true],
			['Your phone', 'Release if wrong', 'smartphone', 'outline', false],
		];
		steps.forEach(([label, sub, mark, kind, isLogo], i) => {
			const y = 30 + i * 108;
			f.box({
				x: 40,
				y,
				w: 280,
				h: 72,
				kind,
				label,
				sub,
				size: 15,
				...(isLogo ? { logo: mark } : { icon: mark }),
			});
			if (i < steps.length - 1)
				f.arrow([
					[180, y + 76],
					[180, y + 104],
				]);
		});
		f.note(190, 30 + 4 * 108 + 94, 'then', { size: 14 });
		f.handwrite(20, 800, 'Nobody has to be awake');
		f.handwrite(20, 824, 'until the push.');
	},
};
