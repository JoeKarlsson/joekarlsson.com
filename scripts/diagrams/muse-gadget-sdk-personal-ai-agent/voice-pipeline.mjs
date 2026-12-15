import { GADGET, MUSE, STEP } from './_parts.mjs';

export const alt =
	'Giving the gadget a voice: the Muse agent sends its reply to the gadget as text. The gadget sends that text to a text-to-speech service, a cloud API or Piper on your own machine, gets audio back, and its speaker plays the reply.';

const TTS = {
	kind: 'chalk',
	label: 'Text to speech',
	icon: 'audio-lines',
	sub: ['a cloud API', 'or Piper'],
};

export const desktop = {
	height: 190,
	draw(f) {
		// Built like CData's original: the reply leaves the agent, then the gadget gets it spoken
		const at = (step) => 0.2 + step * STEP;
		f.appear(at(0), () => f.box({ x: 4, y: 50, w: 190, h: 120, stack: true, ...MUSE }));
		f.appear(at(1), () => {
			f.arrow(
				[
					[196, 110],
					[221, 110],
				],
				{ draw: at(1) },
			);
			f.note(208, 36, 'reply as text', { anchor: 'middle' });
		});
		f.appear(at(2), () =>
			f.box({ x: 225, y: 50, w: 190, h: 120, stack: true, sub: 'speaker plays it', ...GADGET }),
		);
		f.appear(at(3), () => f.box({ x: 446, y: 50, w: 190, h: 120, stack: true, ...TTS }));
		f.appear(at(4), () => {
			f.arrow(
				[
					[417, 110],
					[442, 110],
				],
				{ heads: 'both', draw: at(4) },
			);
			f.note(430, 36, 'text in, audio back', { anchor: 'middle' });
		});
	},
};

export const phone = {
	height: 400,
	draw(f) {
		f.box({ x: 70, y: 20, w: 220, h: 66, ...MUSE });
		f.arrow([
			[180, 88],
			[180, 158],
		]);
		f.note(194, 128, 'reply as text', { size: 14 });
		f.box({ x: 70, y: 160, w: 220, h: 66, sub: 'speaker plays it', ...GADGET });
		f.arrow(
			[
				[180, 228],
				[180, 298],
			],
			{ heads: 'both' },
		);
		f.note(194, 268, 'text in, audio back', { size: 14 });
		f.box({ x: 70, y: 300, w: 220, h: 84, ...TTS });
	},
};
