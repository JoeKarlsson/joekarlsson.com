// How a film's audio becomes its language strip, in six steps: the same facts as the post's
// How I counted (and babel-strip/paper/claims.md): windows of 1 to 10 s, Whisper and Qwen agree
// or the window stays "?", three judges with the third asked only on a split, 275 of 288 clips
// agreeing with Joe's ear, one column per minute. The post draws the same figure
// (best-picture-languages/diagram-how-i-counted.mjs): change both together.

export const alt =
	"How Babel Strip counts languages, in six steps: take the dialogue channel of a film's audio track; cut the speech into stretches of 1 to 10 seconds; two speech models, Whisper and Qwen, name each stretch's language and mark it uncertain when they disagree; three more models vote on the uncertain ones, with two of three settling it; I check random samples by ear, and 275 of 288 agree with the pipeline on English vs not; each minute becomes one column of the film's strip. Handwritten notes say that only the uncertain stretches go on to the judges, that the third judge votes only on a split, and that a film's share is its non-English seconds over all the seconds with a language.";

export const desktop = {
	height: 470,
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
		f.handwrite(440, 408, 'the third judge only', { size: 16, arrow: [[520, 394], [524, 376], 6] });
		f.handwrite(440, 430, 'votes on a split', { size: 16 });
		f.handwrite(20, 408, 'share = non-English seconds', {
			size: 16,
			arrow: [[100, 394], [104, 376], 6],
		});
		f.handwrite(20, 430, 'over seconds with a language', { size: 16 });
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
		f.handwrite(196, 490, 'third judge', { size: 15 });
		f.handwrite(196, 510, 'only on a split', { size: 15 });
		f.handwrite(30, 752, 'share = non-English seconds', { size: 15 });
		f.handwrite(30, 774, 'over seconds with a language', { size: 15 });
	},
};
