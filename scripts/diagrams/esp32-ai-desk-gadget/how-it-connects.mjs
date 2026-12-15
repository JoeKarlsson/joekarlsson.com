export const alt =
	'How one spoken question travels: the board sends my voice to Hermes Agent on my homelab. Hermes sends the audio to Whisper on my GPU through Home Assistant and gets text back, asks the LLM what to do, runs the tool calls it picks against my MCP servers (Home Assistant for the house, Grafana for monitoring), then sends the answer to Kokoro on the GPU and plays the audio back on the board.';

const BOARD = { kind: 'pink', label: 'ESP32 board', icon: 'radar', sub: 'hold, talk, listen' };
const HERMES = { kind: 'chalk', label: 'Hermes Agent', icon: 'server', sub: 'on my homelab' };
const MODEL = { kind: 'chalk', label: 'LLM', icon: 'brain', sub: 'local or hosted' };
const WHISPER = { kind: 'chalk', label: 'Whisper', icon: 'mic', sub: 'speech to text' };
const KOKORO = { kind: 'chalk', label: 'Kokoro', icon: 'audio-lines', sub: 'text to speech' };
const HA = { kind: 'chalk', label: 'Home Assistant', logo: 'homeassistant', sub: 'lights, sensors' };
const GRAFANA = { kind: 'chalk', label: 'Grafana', logo: 'grafana', sub: 'server health' };

export const desktop = {
	height: 470,
	draw(f) {
		f.group({ x: 4, y: 250, w: 300, h: 210, label: 'My GPU box' });
		f.group({ x: 336, y: 250, w: 300, h: 210, label: 'MCP servers' });
		f.box({ x: 4, y: 40, w: 160, h: 110, stack: true, ...BOARD, sub: undefined });
		f.box({ x: 240, y: 40, w: 180, h: 110, stack: true, ...HERMES });
		f.box({ x: 476, y: 40, w: 160, h: 110, stack: true, ...MODEL });
		f.box({ x: 20, y: 286, w: 270, h: 74, ...WHISPER });
		f.box({ x: 20, y: 372, w: 270, h: 74, ...KOKORO });
		f.box({ x: 352, y: 286, w: 270, h: 74, ...HA });
		f.box({ x: 352, y: 372, w: 270, h: 74, ...GRAFANA });
		f.arrow([[166, 95], [237, 95]], { heads: 'both' });
		f.note(201, 28, 'voice in,', { anchor: 'middle' });
		f.note(201, 46, 'voice out', { anchor: 'middle' });
		f.arrow([[422, 95], [473, 95]], { heads: 'both' });
		f.arrow([[290, 153], [290, 210], [155, 210], [155, 283]], { heads: 'both' });
		f.note(160, 200, 'audio, text', { anchor: 'middle' });
		f.arrow([[370, 153], [370, 210], [487, 210], [487, 283]], { heads: 'both' });
		f.note(500, 200, 'tool calls', { anchor: 'start' });
	},
};

export const phone = {
	height: 760,
	draw(f) {
		f.box({ x: 70, y: 10, w: 220, h: 70, ...BOARD });
		f.arrow([[180, 82], [180, 120]], { heads: 'both' });
		f.note(194, 106, 'voice', { size: 14 });
		f.box({ x: 70, y: 122, w: 220, h: 70, ...HERMES });
		f.arrow([[180, 194], [180, 232]], { heads: 'both' });
		f.box({ x: 70, y: 234, w: 220, h: 70, ...MODEL });
		f.group({ x: 10, y: 340, w: 340, h: 190, label: 'My GPU box' });
		f.box({ x: 40, y: 366, w: 280, h: 70, ...WHISPER });
		f.box({ x: 40, y: 446, w: 280, h: 70, ...KOKORO });
		f.group({ x: 10, y: 566, w: 340, h: 190, label: 'MCP servers' });
		f.box({ x: 40, y: 592, w: 280, h: 70, ...HA });
		f.box({ x: 40, y: 672, w: 280, h: 70, ...GRAFANA });
		f.arrow([[68, 157], [4, 157], [4, 401], [37, 401]], { heads: 'both' });
		f.arrow([[292, 157], [338, 157], [338, 627], [323, 627]], { heads: 'both' });
	},
};
