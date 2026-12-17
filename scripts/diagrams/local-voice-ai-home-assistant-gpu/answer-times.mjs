// Seconds from transcript to answer on Joe's setup, by path (speech-to-text and the
// voice not included). The unloaded-model case (10 s to ~2 min) is left out: on a shared
// scale it shrinks the other bars to slivers, and the post covers it in "Keep the model loaded".
import { COLORS } from '../draw.mjs';

export const alt =
	"A bar chart of seconds from transcript to answer on my setup, by path, not counting speech-to-text or the voice. A built-in Home Assistant intent answers in about 0.1 seconds. The LLM with its prompt cached takes under 2.5 seconds. The LLM's first answer after the prompt changes takes about 6 seconds.";

const BARS = [
	{ label: 'Built-in intent', value: 0.1, text: '~0.1 s', highlight: true },
	{ label: 'LLM, prompt cached', value: 2.5, text: 'under 2.5 s' },
	{ label: 'LLM, prompt changed', value: 6, text: '~6 s' },
];
const format = (v) => BARS.find((b) => b.value === v).text;

export const desktop = {
	height: 250,
	draw(f) {
		f.note(
			16,
			22,
			'Seconds from transcript to answer, by path. Speech-to-text and voice not included.',
			{
				size: 14,
			},
		);
		f.barChart({
			x: 16,
			y: 44,
			w: 608,
			h: 170,
			bars: BARS,
			max: 7,
			format,
			horizontal: true,
			labelW: 180,
			size: 15,
		});
		f.text(16, 238, 'Let intents handle device control; the LLM gets the rest.', {
			size: 14,
			anchor: 'start',
			color: COLORS.muted,
		});
	},
};

export const phone = {
	height: 300,
	draw(f) {
		f.note(12, 20, 'Seconds from transcript to answer.', { size: 14 });
		f.note(12, 40, 'Speech-to-text and voice not included.', { size: 14 });
		f.barChart({
			x: 8,
			y: 60,
			w: 344,
			h: 180,
			bars: BARS,
			max: 7,
			format,
			horizontal: true,
			labelW: 150,
			size: 14,
		});
		f.text(12, 266, 'Let intents handle device control;', {
			size: 14,
			anchor: 'start',
			color: COLORS.muted,
		});
		f.text(12, 286, 'the LLM gets the rest.', { size: 14, anchor: 'start', color: COLORS.muted });
	},
};
