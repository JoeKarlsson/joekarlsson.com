export const alt =
	"Who answers a voice command. Okay Nabu goes to Home Assistant's built-in intents first. If one matches, Home Assistant does it. If not, the request goes through the LiteLLM gateway to qwen3:8b on my GPU, and if that's down, to a hosted model. Hey Jarvis goes straight to the hosted model. Audio stays at home on every path.";

export const desktop = {
	height: 470,
	draw(f) {
		f.box({
			x: 16,
			y: 40,
			w: 150,
			h: 100,
			kind: 'outline',
			label: 'Okay Nabu',
			icon: 'mic',
			stack: true,
		});
		f.box({
			x: 196,
			y: 40,
			w: 190,
			h: 100,
			kind: 'chalk',
			label: 'Built-in intents',
			sub: 'match? HA does it',
			logo: 'homeassistant',
			stack: true,
		});
		f.box({
			x: 416,
			y: 40,
			w: 208,
			h: 100,
			kind: 'chalk',
			label: 'LiteLLM gateway',
			logo: 'litellm',
			stack: true,
		});
		f.box({
			x: 416,
			y: 220,
			w: 208,
			h: 100,
			kind: 'pink',
			label: 'qwen3:8b',
			sub: 'Ollama on my GPU',
			logo: 'ollama',
			stack: true,
		});
		f.box({
			x: 196,
			y: 220,
			w: 190,
			h: 100,
			kind: 'dashed',
			label: 'Hosted model',
			sub: 'over the internet',
			icon: 'cloud',
			stack: true,
		});
		f.box({
			x: 16,
			y: 330,
			w: 150,
			h: 100,
			kind: 'outline',
			label: 'Hey Jarvis',
			icon: 'mic',
			stack: true,
		});
		f.arrow([
			[168, 90],
			[194, 90],
		]);
		f.arrow([
			[388, 90],
			[414, 90],
		]);
		f.note(372, 24, 'no match', { size: 14 });
		f.arrow([
			[580, 142],
			[580, 218],
		]);
		f.arrow(
			[
				[440, 142],
				[440, 180],
				[291, 180],
				[291, 218],
			],
			{ dashed: true },
		);
		f.note(250, 168, 'if the GPU is down', { size: 14 });
		f.arrow([
			[168, 380],
			[291, 380],
			[291, 322],
		]);
		f.note(196, 456, 'Audio stays at home on every path. Only text goes out.', { size: 14 });
	},
};

export const phone = {
	height: 640,
	draw(f) {
		const box = (y, spec) => f.box({ x: 40, y, w: 260, h: 74, ...spec });
		box(16, { kind: 'outline', label: 'Okay Nabu', icon: 'mic' });
		box(116, {
			kind: 'chalk',
			label: 'Built-in intents',
			sub: 'match? HA does it',
			logo: 'homeassistant',
		});
		box(216, {
			kind: 'chalk',
			label: 'LiteLLM gateway',
			sub: 'no intent matched',
			logo: 'litellm',
		});
		box(316, { kind: 'pink', label: 'qwen3:8b', sub: 'Ollama on my GPU', logo: 'ollama' });
		box(436, {
			kind: 'dashed',
			label: 'Hosted model',
			sub: 'GPU down, or Hey Jarvis',
			icon: 'cloud',
		});
		box(556, { kind: 'outline', label: 'Hey Jarvis', icon: 'mic' });
		f.arrow([
			[170, 88],
			[170, 114],
		]);
		f.arrow([
			[170, 188],
			[170, 214],
		]);
		f.arrow([
			[170, 288],
			[170, 314],
		]);
		f.arrow(
			[
				[302, 251],
				[340, 251],
				[340, 471],
				[302, 471],
			],
			{ dashed: true },
		);
		f.arrow([
			[170, 554],
			[170, 508],
		]);
		f.note(40, 406, 'Audio stays home. Only text goes out.', { size: 14 });
	},
};
