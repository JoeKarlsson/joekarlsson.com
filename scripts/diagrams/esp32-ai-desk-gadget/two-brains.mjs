export const alt =
	"One board, two brains: the same ESP32 board runs either Muse firmware, which sends my voice to Meta's Muse agent in Meta's cloud, or Hermes Gadget firmware, which sends it to the Hermes Agent on my homelab. Hermes turns speech into text and back with Whisper and Kokoro on my GPU through Home Assistant, and answers with my MCP servers. I flash one or the other over USB.";

const BOARD = { kind: 'pink', label: 'ESP32 board', icon: 'radar', sub: 'mics, speaker' };
const MUSE = { kind: 'chalk', label: 'Muse agent', logo: 'meta' };
const HERMES = { kind: 'chalk', label: 'Hermes Agent', icon: 'server', sub: 'my models' };
const VOICE = { kind: 'chalk', label: 'GPU voice', logo: 'homeassistant', sub: 'Whisper + Kokoro' };
const MCP = { kind: 'chalk', label: 'MCP servers', logo: 'modelcontextprotocol', sub: 'smart home, monitoring' };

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
		f.arrow([[89, 148], [89, 95], [297, 95]], { heads: 'both' });
		f.note(104, 82, 'Muse firmware');
		f.arrow([[176, 257], [297, 257]], { heads: 'both' });
		f.note(184, 244, 'Hermes Gadget');
		f.note(184, 280, 'firmware');
		f.arrow([[367, 299], [367, 331]], { heads: 'both' });
		f.arrow([[543, 299], [543, 331]], { heads: 'both' });
		f.handwrite(10, 330, 'Flash one or', { size: 18 });
		f.handwrite(10, 354, 'the other over USB.', { size: 18, arrow: [[130, 318], [112, 286], -8] });
	},
};

export const phone = {
	height: 640,
	draw(f) {
		f.box({ x: 70, y: 10, w: 220, h: 84, ...BOARD });
		f.arrow([[120, 96], [120, 170]], { heads: 'both' });
		f.note(130, 128, 'Muse', { size: 14 });
		f.arrow([[240, 96], [240, 310]], { heads: 'both' });
		f.note(250, 140, 'Hermes', { size: 14 });
		f.group({ x: 10, y: 150, w: 200, h: 110, label: "Meta's cloud" });
		f.box({ x: 26, y: 186, w: 170, h: 60, ...MUSE });
		f.group({ x: 10, y: 290, w: 340, h: 340, label: 'My homelab' });
		f.box({ x: 90, y: 312, w: 220, h: 76, ...HERMES });
		f.arrow([[200, 390], [200, 420]], { heads: 'both' });
		f.box({ x: 70, y: 422, w: 260, h: 76, ...VOICE });
		f.arrow([[200, 500], [200, 530]], { heads: 'both' });
		f.box({ x: 70, y: 532, w: 260, h: 84, ...MCP });
	},
};
