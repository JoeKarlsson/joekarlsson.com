// How long one voice command takes to answer on Joe's setup, by path. Bars show the
// slow end of each range; the printed label gives the whole range.
import { COLORS } from '../draw.mjs';

export const alt =
	"A bar chart of how long one voice command takes to answer on my setup, by path. A built-in Home Assistant intent answers in about 0.1 seconds. The LLM with the model already loaded takes 0.5 to 2.5 seconds. The LLM's first answer after the prompt changes takes about 6 seconds. The LLM with the model unloaded takes 10 seconds to almost 2 minutes.";

const BARS = [
	{ label: 'Built-in intent', value: 0.1, text: '0.1 s', highlight: true },
	{ label: 'LLM, model loaded', value: 2.5, text: '0.5-2.5 s' },
	{ label: 'LLM, new prompt', value: 6, text: '~6 s' },
	{ label: 'LLM, model unloaded', value: 110, text: '10 s to ~2 min' },
];
const format = (v) => BARS.find((b) => b.value === v).text;

export const desktop = {
	height: 300,
	draw(f) {
		f.note(16, 22, 'Seconds to answer one voice command on my setup. Bars show the slow end.', {
			size: 14,
		});
		f.barChart({
			x: 16,
			y: 44,
			w: 608,
			h: 220,
			bars: BARS,
			max: 150,
			format,
			horizontal: true,
			labelW: 170,
			size: 15,
		});
		f.text(16, 288, 'Keep the model loaded, and let intents handle device control.', {
			size: 14,
			anchor: 'start',
			color: COLORS.muted,
		});
	},
};

export const phone = {
	height: 330,
	draw(f) {
		f.note(12, 20, 'Seconds to answer one command.', { size: 14 });
		f.note(12, 40, 'Bars show the slow end.', { size: 14 });
		f.barChart({
			x: 8,
			y: 60,
			w: 344,
			h: 230,
			bars: BARS,
			max: 200,
			format,
			horizontal: true,
			labelW: 150,
			size: 14,
		});
		f.text(12, 314, 'Keep the model loaded.', { size: 14, anchor: 'start', color: COLORS.muted });
	},
};
