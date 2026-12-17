// Seconds to turn one spoken command into text, by engine and hardware.
// Pi 4 / Green and Intel NUC: Home Assistant's local voice guide
// (home-assistant.io/voice_control/voice_remote_local_assistant/). GPU: Joe's own setup.
import { COLORS } from '../draw.mjs';

export const alt =
	"A bar chart of seconds to turn one spoken command into text. Speech-to-Phrase on a Raspberry Pi 4 or Home Assistant Green: under 1 second. Whisper on a Raspberry Pi 4: about 8 seconds. Whisper on an Intel NUC: under 1 second. faster-whisper on a GPU in my setup: about 0.4 seconds. Pi and NUC numbers from Home Assistant's docs; the GPU number is my own measurement.";

const BARS = [
	{ label: 'Speech-to-Phrase, Pi 4', value: 1, text: 'under 1 s', highlight: true },
	{ label: 'Whisper, Pi 4', value: 8, text: '~8 s' },
	{ label: 'Whisper, Intel NUC', value: 0.99, text: 'under 1 s' },
	{ label: 'faster-whisper, GPU', value: 0.4, text: '~0.4 s' },
];
const format = (v) => BARS.find((b) => b.value === v).text;

export const desktop = {
	height: 300,
	draw(f) {
		f.note(
			16,
			22,
			'Seconds to turn one spoken command into text. "Under 1 s" bars are drawn at 1 s.',
			{
				size: 14,
			},
		);
		f.barChart({
			x: 16,
			y: 44,
			w: 608,
			h: 220,
			bars: BARS,
			max: 8,
			format,
			horizontal: true,
			labelW: 200,
			size: 15,
		});
		f.text(16, 288, "Source: Home Assistant's docs (Pi, NUC); my measurement (GPU).", {
			size: 14,
			anchor: 'start',
			color: COLORS.muted,
		});
	},
};

export const phone = {
	height: 340,
	draw(f) {
		f.note(12, 20, 'Seconds to turn one spoken', { size: 14 });
		f.note(12, 40, 'command into text.', { size: 14 });
		f.barChart({
			x: 8,
			y: 60,
			w: 344,
			h: 230,
			bars: BARS,
			max: 8,
			format,
			horizontal: true,
			labelW: 170,
			size: 14,
		});
		f.text(12, 310, 'Source: HA docs (Pi, NUC);', {
			size: 13,
			anchor: 'start',
			color: COLORS.muted,
		});
		f.text(12, 328, 'my measurement (GPU).', { size: 13, anchor: 'start', color: COLORS.muted });
	},
};
