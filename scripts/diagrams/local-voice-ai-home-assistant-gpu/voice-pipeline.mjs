export const alt =
	"The voice pipeline: the Voice PE hears the wake word itself, the microphone audio goes to faster-whisper on an 8GB Quadro for speech to text, then, for anything Home Assistant's own intents can't handle, through a LiteLLM gateway to qwen3:8b on Ollama on the RTX A4000 server for intent and a response, then to Kokoro on the same Quadro host as Whisper for text to speech, and out of the speaker.";

const STEPS = [
	{ label: 'Wake word', sub: 'heard on the Voice PE', icon: 'mic' },
	{ label: 'Microphone', sub: 'audio', icon: 'audio-lines' },
	{
		label: 'faster-whisper',
		sub: ['speech to text,', '8GB Quadro'],
		icon: 'audio-lines',
		kind: 'chalk',
	},
	{
		label: 'qwen3:8b',
		sub: ['when HA intents miss,', 'A4000, via LiteLLM'],
		logo: 'ollama',
		kind: 'pink',
	},
	{ label: 'Kokoro', sub: ['text to speech,', '8GB Quadro'], icon: 'audio-lines', kind: 'chalk' },
	{ label: 'Speaker', sub: 'the response', icon: 'speaker' },
];

export const desktop = {
	height: 340,
	draw(f) {
		// Two rows of three, read left to right, then down and left to right again
		const xs = [16, 232, 448];
		STEPS.forEach((s, i) =>
			f.box({
				x: xs[i % 3],
				y: i < 3 ? 30 : 200,
				w: 176,
				h: 116,
				size: 15,
				subSize: 13,
				stack: true,
				...s,
			}),
		);
		[0, 1].forEach((i) =>
			f.arrow([
				[xs[i] + 178, 88],
				[xs[i + 1] - 2, 88],
			]),
		);
		f.arrow([
			[536, 148],
			[536, 172],
			[104, 172],
			[104, 198],
		]);
		[0, 1].forEach((i) =>
			f.arrow([
				[xs[i] + 178, 258],
				[xs[i + 1] - 2, 258],
			]),
		);
	},
};

export const phone = {
	height: 600,
	draw(f) {
		STEPS.forEach((s, i) => {
			f.box({ x: 40, y: 16 + i * 98, w: 280, h: 74, size: 15, subSize: 14, ...s });
			if (i < STEPS.length - 1)
				f.arrow([
					[180, 16 + i * 98 + 76],
					[180, 16 + (i + 1) * 98 - 2],
				]);
		});
	},
};
