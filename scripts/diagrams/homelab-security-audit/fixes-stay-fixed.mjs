export const alt =
	'How I keep a fix fixed: I make the fix in code, never by hand, and my containers rebuild from that code, so a fix made by hand would vanish at the next rebuild. A daily check then tests that the fix still holds: no root SSH by password, no root keys nobody recognizes, no privileged containers, no Pi taking SSH passwords. If one comes back, it warns me and I fix it in code again. A test also refuses any commit that puts a secret in a URL.';

const STEPS = [
	{ label: 'Fix it', sub: ['in code, not', 'by hand'], icon: 'file-code' },
	{ label: 'Rebuild', sub: 'from that code', icon: 'refresh-cw' },
	{ label: 'Daily check', sub: 'still fixed?', icon: 'list-checks', kind: 'pink' },
	{ label: 'Warn me', sub: 'if it came back', icon: 'bell' },
];

const CHECKS = [
	'root SSH by password',
	'root keys nobody recognizes',
	'privileged containers',
	'a Pi taking SSH passwords again',
];

function checkList(f, { x, y, w }) {
	f.group({ x, y, w, h: 30 + CHECKS.length * 24, label: 'The daily check looks for' });
	CHECKS.forEach((c, i) =>
		f.text(x + 16, y + 30 + i * 24, `• ${c}`, { size: 14, anchor: 'start' }),
	);
}

export const desktop = {
	height: 450,
	draw(f) {
		const w = 136;
		const h = 110;
		const xs = [16, 172, 328, 488];
		const y = 40;
		STEPS.forEach((s, i) => {
			f.box({
				x: xs[i],
				y,
				w,
				h,
				kind: s.kind ?? 'chalk',
				size: 15,
				subSize: 13,
				stack: true,
				...s,
			});
			if (i < 3)
				f.arrow([
					[xs[i] + w + 2, y + h / 2],
					[xs[i + 1] - 2, y + h / 2],
				]);
		});
		f.note(476, y + h / 2 - 12, 'no', { anchor: 'middle', size: 13 });
		f.arrow([
			[xs[3] + w / 2, y + h + 2],
			[xs[3] + w / 2, y + h + 40],
			[xs[0] + w / 2, y + h + 40],
			[xs[0] + w / 2, y + h + 4],
		]);
		f.note(400, y + h + 32, 'fix it in code again', { anchor: 'middle', size: 13 });
		f.handwrite(240, y + h + 92, 'a fix made by hand vanishes here', {
			anchor: 'middle',
			size: 17,
			arrow: [[240, y + h + 76], [238, y + h + 6], 0.2],
		});
		checkList(f, { x: 16, y: 300, w: 360 });
		f.note(392, 336, 'and a test refuses any', { size: 14 });
		f.note(392, 356, 'commit that puts a', { size: 14 });
		f.note(392, 376, 'secret in a URL', { size: 14 });
	},
};

export const phone = {
	height: 690,
	draw(f) {
		const w = 190;
		const h = 76;
		const step = 96;
		STEPS.forEach((s, i) => {
			const y = 20 + i * step;
			f.box({ x: 50, y, w, h, kind: s.kind ?? 'chalk', size: 15, subSize: 13, ...s });
			if (i < 3)
				f.arrow([
					[145, y + h + 2],
					[145, y + step - 2],
				]);
		});
		f.note(157, 20 + 2 * step + h + 10, 'no', { size: 13 });
		f.arrow([
			[48, 20 + 3 * step + h / 2],
			[24, 20 + 3 * step + h / 2],
			[24, 20 + h / 2],
			[46, 20 + h / 2],
		]);
		f.handwrite(266, 20 + step + 4, 'a fix', { anchor: 'start', size: 16 });
		f.handwrite(266, 20 + step + 24, 'made by', { anchor: 'start', size: 16 });
		f.handwrite(266, 20 + step + 44, 'hand', { anchor: 'start', size: 16 });
		f.handwrite(266, 20 + step + 64, 'vanishes', {
			anchor: 'start',
			size: 16,
			arrow: [[262, 20 + step + 34], [244, 20 + step + 31], 0],
		});
		checkList(f, { x: 8, y: 440, w: 344 });
		f.note(16, 600, 'And a test refuses any commit', { size: 14 });
		f.note(16, 620, 'that puts a secret in a URL.', { size: 14 });
	},
};
