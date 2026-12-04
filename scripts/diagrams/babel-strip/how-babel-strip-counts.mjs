// How a film's audio becomes its language strip, in six steps: the same facts as the post's
// How I counted (and babel-strip/paper/claims.md): windows of 1 to 10 s, Whisper and Qwen agree
// or the window stays "?", three judges with the third asked only on a split, 275 of 288 clips
// agreeing with Joe's ear, one column per minute. The post's figure (diagram-how-i-counted) has
// four handwritten notes; this one keeps only the first, since each note's write-on adds ~50 KB
// of inline SVG and project pages on main don't lazy-load their diagram yet. The draft branch
// lazy-loads it and shows all four notes; the full figure ships when the post merges.

export const alt =
	"How Babel Strip counts languages, in six steps: take the dialogue channel of a film's audio track; cut the speech into stretches of 1 to 10 seconds; two speech models, Whisper and Qwen, name each stretch's language and mark it uncertain when they disagree; three more models vote on the uncertain ones, with two of three settling it; I check random samples by ear, and 275 of 288 agree with the pipeline on English vs not; each minute becomes one column of the film's strip. A handwritten note says that only the uncertain stretches go on to the judges.";

export const desktop = {
	height: 400,
	draw(f) {
		const row1 = 40;
		const row2 = 270;
		const h = 100;
		const w = 180;
		const box = (x, y, kind, label, sub, icon) =>
			f.box({ x, y, w, h, kind, label, sub, icon, size: 17, subSize: 14 });
		box(20, row1, 'ink', 'The dialogue', ['center channel,', 'or the mono mix'], 'audio-lines');
		box(230, row1, 'chalk', 'Stretches', ['1 to 10 seconds', 'of speech each'], 'split');
		box(440, row1, 'chalk', 'Two models', ['Whisper + Qwen:', 'agree, or "?"'], 'bot');
		box(440, row2, 'chalk', 'Three judges', ['2 of 3 agreeing', 'settles a "?"'], 'scale');
		box(230, row2, 'ink', 'My ear', ['sampled clips:', '275 of 288 agree'], 'user');
		box(20, row2, 'pink', 'The strip', ['one column', 'per minute'], 'film');
		f.arrow([
			[204, row1 + h / 2],
			[226, row1 + h / 2],
		]);
		f.arrow([
			[414, row1 + h / 2],
			[436, row1 + h / 2],
		]);
		f.arrow([
			[530, row1 + h + 4],
			[530, row2 - 4],
		]);
		f.arrow([
			[436, row2 + h / 2],
			[414, row2 + h / 2],
		]);
		f.arrow([
			[226, row2 + h / 2],
			[204, row2 + h / 2],
		]);
		f.handwrite(300, 196, 'only the "?"s go on', { size: 17, arrow: [[458, 194], [522, 206], 12] });
	},
};

export const phone = {
	height: 800,
	draw(f) {
		const w = 300;
		const h = 78;
		const x = 30;
		const ys = [30, 150, 270, 390, 530, 650];
		const steps = [
			['ink', 'The dialogue', 'center channel, or the mono mix', 'audio-lines'],
			['chalk', 'Stretches', '1 to 10 seconds each', 'split'],
			['chalk', 'Two models', 'Whisper + Qwen: agree, or "?"', 'bot'],
			['chalk', 'Three judges', '2 of 3 agreeing settles a "?"', 'scale'],
			['ink', 'My ear', ['275 of 288 sampled clips', 'agree on English or not'], 'user'],
			['pink', 'The strip', 'one column per minute', 'film'],
		];
		steps.forEach(([kind, label, sub, icon], i) =>
			f.box({ x, y: ys[i], w, h, kind, label, sub, icon, size: 16, subSize: 14 }),
		);
		for (let i = 0; i < ys.length - 1; i++)
			f.arrow([
				[x + w / 2, ys[i] + h + 4],
				[x + w / 2, ys[i + 1] - 4],
			]);
		f.handwrite(204, 372, 'only the "?"s', { size: 16, arrow: [[200, 372], [188, 372], 6] });
	},
};
