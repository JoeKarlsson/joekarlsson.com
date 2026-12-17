export const alt =
	"Four ways to run local voice in Home Assistant, from smallest to largest, starting where I'd start. A Raspberry Pi or Home Assistant Green runs Speech-to-Phrase, built-in intents and Piper: fixed phrases about your devices, no LLM. A mini PC runs Whisper's smaller models on its processor: open-ended speech, about a second per command. One used GPU with room for qwen3:8b (about 8GB) runs faster-whisper and an 8B model like qwen3:8b: open-ended speech plus questions and multi-step commands. My setup: two old servers in the attic.";

const TIERS = [
	{
		label: 'Pi or HA Green',
		sub: ['Speech-to-Phrase, Piper.', 'Fixed phrases, no LLM.'],
		logo: 'raspberrypi',
		kind: 'pink',
	},
	{
		label: 'Mini PC',
		sub: ['Whisper on the CPU.', 'Any phrase, about 1 s.'],
		icon: 'cpu',
		kind: 'chalk',
	},
	{
		label: 'One used GPU',
		sub: ['~8GB free for qwen3:8b.', 'Questions, multi-step.'],
		logo: 'nvidia',
		kind: 'chalk',
	},
	{ label: 'My setup', sub: ['Two old servers', 'in the attic.'], icon: 'server', kind: 'chalk' },
];

export const desktop = {
	height: 330,
	draw(f) {
		TIERS.forEach((t, i) =>
			f.box({ x: i % 2 ? 328 : 16, y: i < 2 ? 20 : 160, w: 296, h: 120, stack: true, ...t }),
		);
		f.arrow([
			[314, 80],
			[326, 80],
		]);
		f.arrow([
			[476, 142],
			[476, 150],
			[164, 150],
			[164, 158],
		]);
		f.arrow([
			[314, 220],
			[326, 220],
		]);
	},
};

export const phone = {
	height: 560,
	draw(f) {
		TIERS.forEach((t, i) => f.box({ x: 30, y: 16 + i * 136, w: 300, h: 110, stack: true, ...t }));
		[0, 1, 2].forEach((i) =>
			f.arrow([
				[180, 16 + i * 136 + 112],
				[180, 16 + (i + 1) * 136 - 2],
			]),
		);
	},
};
