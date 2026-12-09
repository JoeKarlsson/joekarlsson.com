export const alt =
	'The quarantine loop. A device touches the OpenCanary tripwire, a fake backup NAS. Alertmanager pages me, and Home Assistant pushes the alert to my phone with a Quarantine button. I tap it and confirm with Face ID, and Home Assistant calls a short responder script, which asks UniFi to move that device onto the Quarantine network, where it can reach DNS and nothing else. A Release button on the next push puts it back.';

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
			kind: 'pink',
			label: 'Alertmanager',
			sub: 'pages me',
			icon: 'bell',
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
			kind: 'chalk',
			label: 'Home Assistant',
			sub: 'push to my phone',
			logo: 'homeassistant',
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
			kind: 'outline',
			label: 'Your phone',
			sub: 'tap, then Face ID',
			icon: 'smartphone',
			size: 15,
			stack: true,
		});
		f.arrow([
			[530, 268],
			[530, 316],
		]);
		f.note(520, 297, 'via Home Assistant', { anchor: 'end', size: 13 });
		f.box({
			x: 440,
			y: 320,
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
			[436, 362],
			[414, 362],
		]);
		f.box({
			x: 230,
			y: 320,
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
			[226, 362],
			[204, 362],
		]);
		f.box({
			x: 20,
			y: 320,
			w: 180,
			h: 84,
			kind: 'dashed',
			label: 'Quarantine',
			sub: 'reaches DNS only',
			icon: 'shield-alert',
			size: 15,
			stack: true,
		});
		f.handwrite(250, 452, 'A Release button on the next push', {
			arrow: [[244, 446], [150, 412], -18],
		});
		f.handwrite(250, 476, 'puts it back.');
	},
};

export const phone = {
	height: 900,
	draw(f) {
		const steps = [
			['OpenCanary', 'a device touches it', 'bird', 'chalk', false],
			['Alertmanager', 'pages me', 'bell', 'pink', false],
			['Home Assistant', 'push to my phone', 'homeassistant', 'chalk', true],
			['Your phone', 'tap, then Face ID', 'smartphone', 'outline', false],
			['Responder', 'short Python script', 'python', 'pink', true],
			['UniFi', 'moves that device', 'ubiquiti', 'chalk', true],
			['Quarantine', 'reaches DNS only', 'shield-alert', 'dashed', false],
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
		f.note(190, 30 + 3 * 108 + 94, 'via Home Assistant', { size: 13 });
		f.handwrite(20, 800, 'A Release button on the next', { arrow: [[282, 790], [300, 756], -16] });
		f.handwrite(20, 824, 'push puts it back.');
	},
};
