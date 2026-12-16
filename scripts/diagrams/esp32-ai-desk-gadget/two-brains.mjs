export const alt =
	"One board, two brains: the same ESP32 board runs either Muse firmware, which sends my voice to Meta's Muse agent in Meta's cloud, or Hermes Gadget firmware, which sends it to the Hermes Agent on my homelab. Hermes turns speech into text and back with Whisper and Kokoro on my GPU through Home Assistant, and answers with my MCP servers. I flash one or the other over USB.";

const BOARD = { kind: 'pink', label: 'ESP32 board', icon: 'radar', sub: 'mics, speaker' };
const MUSE = { kind: 'chalk', label: 'Muse agent', logo: 'meta' };
const HERMES = { kind: 'chalk', label: 'Hermes Agent', icon: 'server', sub: 'picks the model' };
const VOICE = { kind: 'chalk', label: 'GPU voice', logo: 'homeassistant', sub: 'Whisper + Kokoro' };
const MCP = {
	kind: 'chalk',
	label: 'MCP servers',
	logo: 'modelcontextprotocol',
	sub: 'smart home, monitoring',
};

export const desktop = {
	height: 460,
	draw(f) {
		f.group({ x: 270, y: 30, w: 366, h: 110, label: "Meta's cloud" });
		f.group({ x: 270, y: 190, w: 366, h: 256, label: 'My homelab' });
		f.box({ x: 4, y: 150, w: 170, h: 130, stack: true, ...BOARD });
		f.box({ x: 300, y: 62, w: 306, h: 66, ...MUSE });
		f.box({ x: 300, y: 220, w: 306, h: 76, ...HERMES });
		f.box({ x: 282, y: 334, w: 170, h: 100, stack: true, ...VOICE });
		f.box({ x: 458, y: 334, w: 170, h: 100, stack: true, ...MCP, sub: undefined });
		f.arrow(
			[
				[89, 148],
				[89, 95],
				[297, 95],
			],
			{ heads: 'both' },
		);
		f.note(104, 82, 'Muse firmware');
		f.arrow(
			[
				[176, 257],
				[297, 257],
			],
			{ heads: 'both' },
		);
		f.note(184, 226, 'Hermes Gadget');
		f.note(184, 244, 'firmware');
		f.arrow(
			[
				[367, 299],
				[367, 331],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[543, 299],
				[543, 331],
			],
			{ heads: 'both' },
		);
		f.handwrite(10, 330, 'Flash one or', { size: 18 });
		f.handwrite(10, 354, 'the other over USB.', { size: 18, arrow: [[130, 318], [112, 286], -8] });
	},
};

export const phone = {
	height: 600,
	draw(f) {
		f.group({ x: 10, y: 168, w: 190, h: 98, label: "Meta's cloud" });
		f.group({ x: 10, y: 290, w: 340, h: 296, label: 'My homelab' });
		f.box({ x: 70, y: 10, w: 220, h: 84, ...BOARD });
		f.box({ x: 20, y: 202, w: 170, h: 56, ...MUSE });
		f.box({ x: 90, y: 318, w: 220, h: 76, ...HERMES });
		f.box({ x: 22, y: 444, w: 154, h: 128, stack: true, ...VOICE });
		f.box({ x: 184, y: 444, w: 154, h: 128, stack: true, ...MCP, sub: undefined });
		f.arrow(
			[
				[150, 96],
				[150, 199],
			],
			{ heads: 'both' },
		);
		f.note(142, 114, 'Muse', { size: 15, anchor: 'end' });
		f.note(142, 132, 'firmware', { size: 15, anchor: 'end' });
		f.arrow(
			[
				[216, 96],
				[216, 315],
			],
			{ heads: 'both' },
		);
		f.note(224, 114, 'Hermes Gadget', { size: 15 });
		f.note(224, 132, 'firmware', { size: 15 });
		f.handwrite(226, 186, 'Flash one', { size: 17 });
		f.handwrite(226, 208, 'or the other', { size: 17 });
		f.handwrite(226, 230, 'over USB.', { size: 17 });
		f.arrow(
			[
				[133, 396],
				[133, 441],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[267, 396],
				[267, 441],
			],
			{ heads: 'both' },
		);
	},
};
