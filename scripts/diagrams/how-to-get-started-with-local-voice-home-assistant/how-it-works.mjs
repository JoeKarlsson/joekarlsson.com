export const alt =
	"How a local voice command flows through Home Assistant: a speaker hears the wake word and your command, speech-to-text turns it into text, Home Assistant's built-in intents (or an optional local LLM) work out what you meant and do it, and text-to-speech reads the answer back through the speaker. Everything runs on your own network.";

export const desktop = {
	height: 380,
	draw(f) {
		f.group({ x: 8, y: 30, w: 624, h: 340, label: 'Your network' });
		const X = [24, 232, 440];
		f.box({
			x: X[0],
			y: 70,
			w: 176,
			h: 120,
			kind: 'outline',
			label: 'Speaker',
			sub: ['hears', '"Okay Nabu"'],
			icon: 'speaker',
			stack: true,
		});
		f.box({
			x: X[1],
			y: 70,
			w: 176,
			h: 120,
			kind: 'chalk',
			label: 'Speech-to-text',
			sub: ['Speech-to-Phrase', 'or Whisper'],
			icon: 'audio-lines',
			stack: true,
		});
		f.box({
			x: X[2],
			y: 70,
			w: 188,
			h: 120,
			kind: 'pink',
			label: 'Built-in intents',
			sub: ['works out', 'what you meant'],
			logo: 'homeassistant',
			stack: true,
		});
		f.box({
			x: X[2],
			y: 236,
			w: 188,
			h: 120,
			kind: 'dashed',
			label: 'Local LLM',
			sub: ['optional,', 'needs a GPU'],
			logo: 'ollama',
			stack: true,
		});
		f.box({
			x: X[1],
			y: 236,
			w: 176,
			h: 120,
			kind: 'chalk',
			label: 'Text-to-speech',
			sub: ['Piper reads', 'the answer'],
			icon: 'message-square',
			stack: true,
		});
		f.arrow([
			[202, 130],
			[230, 130],
		]);
		f.arrow([
			[410, 130],
			[438, 130],
		]);
		f.arrow(
			[
				[586, 192],
				[586, 234],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[466, 192],
			[466, 213],
			[320, 213],
			[320, 234],
		]);
		f.arrow([
			[230, 296],
			[112, 296],
			[112, 192],
		]);
	},
};

export const phone = {
	height: 560,
	draw(f) {
		const box = (y, spec) => f.box({ x: 30, y, w: 250, h: 74, ...spec });
		box(16, { kind: 'outline', label: 'Speaker', sub: 'hears "Okay Nabu"', icon: 'speaker' });
		box(116, {
			kind: 'chalk',
			label: 'Speech-to-text',
			sub: 'Phrase or Whisper',
			icon: 'audio-lines',
		});
		box(216, {
			kind: 'pink',
			label: 'Built-in intents',
			sub: 'what you meant',
			logo: 'homeassistant',
		});
		box(316, { kind: 'dashed', label: 'Local LLM', sub: 'optional, GPU', logo: 'ollama' });
		box(436, { kind: 'chalk', label: 'Text-to-speech', sub: 'Piper', icon: 'message-square' });
		f.arrow([
			[155, 92],
			[155, 114],
		]);
		f.arrow([
			[155, 192],
			[155, 214],
		]);
		f.arrow(
			[
				[155, 292],
				[155, 314],
			],
			{ heads: 'both' },
		);
		f.arrow([
			[282, 253],
			[320, 253],
			[320, 473],
			[282, 473],
		]);
		f.arrow([
			[28, 473],
			[12, 473],
			[12, 53],
			[28, 53],
		]);
		f.note(30, 540, 'All on your own network.', { size: 14 });
	},
};
