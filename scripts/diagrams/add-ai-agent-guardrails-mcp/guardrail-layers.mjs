export const alt =
	'Where the guardrails sit. The agent calls its model through Connect AI’s LLM Gateway with a virtual key, and the gateway adds logs, a budget and failover before reaching Anthropic, OpenAI, Gemini or Azure OpenAI. It reaches data through Connect AI’s MCP server with a personal access token, which limits it to read-only tools and applies masking and permissions before the DemoCustomers data comes back.';

const PROVIDERS = ['anthropic', 'openai', 'googlegemini', 'microsoftazure'];

/** The four model providers in a 2x2 grid of logos centred on (cx, cy). */
function providers(f, cx, cy, gap) {
	PROVIDERS.forEach((logo, i) => {
		const x = cx + (i % 2 ? gap / 2 : -gap / 2);
		const y = cy + (i < 2 ? -gap / 2 : gap / 2);
		f.logo(logo, x - f.logoWidth(logo, 28) / 2, y, 28);
	});
}

export const desktop = {
	height: 460,
	draw(f) {
		f.group({ x: 186, y: 40, w: 236, h: 310, label: 'Connect AI' });
		f.group({ x: 474, y: 52, w: 150, h: 140, label: 'Model providers' });

		f.box({ x: 16, y: 162, w: 132, h: 56, label: 'Agent', icon: 'bot' });
		f.box({
			x: 202,
			y: 76,
			w: 204,
			h: 96,
			kind: 'pink',
			label: 'LLM Gateway',
			sub: ['logs, budget,', 'failover'],
			icon: 'route',
		});
		f.box({
			x: 202,
			y: 208,
			w: 204,
			h: 124,
			kind: 'pink',
			label: 'MCP server',
			sub: ['read-only tools,', 'masking,', 'permissions'],
			logo: 'modelcontextprotocol',
		});
		providers(f, 549, 126, 64);
		f.box({
			x: 466,
			y: 212,
			w: 158,
			h: 112,
			kind: 'chalk',
			label: 'Your data',
			sub: 'DemoCustomers',
			icon: 'database',
			stack: true,
		});

		f.arrow(
			[
				[60, 160],
				[60, 124],
				[200, 124],
			],
			{ heads: 'both' },
		);
		f.note(72, 114, 'virtual key');
		f.arrow(
			[
				[60, 220],
				[60, 270],
				[200, 270],
			],
			{ heads: 'both' },
		);
		f.note(72, 260, 'PAT');
		f.arrow(
			[
				[408, 124],
				[472, 124],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[408, 270],
				[464, 270],
			],
			{ heads: 'both' },
		);

		// The post's claim: no middleware, nothing in the agent's code
		f.handwrite(150, 400, 'Every guardrail runs in here,', { size: 17 });
		f.handwrite(150, 424, 'none of them is in the agent’s code.', {
			size: 17,
			arrow: [[140, 394], [190, 342], 12],
		});
	},
};

export const phone = {
	height: 640,
	draw(f) {
		f.group({ x: 8, y: 132, w: 344, h: 208, label: 'Connect AI' });
		f.group({ x: 8, y: 392, w: 164, h: 140, label: 'Model providers' });

		f.box({ x: 110, y: 16, w: 140, h: 54, label: 'Agent', icon: 'bot' });
		f.box({
			x: 16,
			y: 164,
			w: 158,
			h: 164,
			kind: 'pink',
			label: ['LLM', 'Gateway'],
			sub: ['logs, budget,', 'failover'],
			icon: 'route',
			stack: true,
			size: 15,
		});
		f.box({
			x: 186,
			y: 164,
			w: 158,
			h: 164,
			kind: 'pink',
			label: ['MCP', 'server'],
			sub: ['read-only tools,', 'masking,', 'permissions'],
			logo: 'modelcontextprotocol',
			stack: true,
			size: 15,
		});
		providers(f, 90, 470, 60);
		f.box({
			x: 192,
			y: 392,
			w: 152,
			h: 124,
			kind: 'chalk',
			label: ['Your', 'data'],
			sub: 'DemoCustomers',
			icon: 'database',
			stack: true,
			size: 15,
		});

		f.arrow(
			[
				[140, 72],
				[140, 162],
			],
			{ heads: 'both' },
		);
		f.note(40, 100, 'virtual key', { size: 14 });
		f.arrow(
			[
				[220, 72],
				[220, 162],
			],
			{ heads: 'both' },
		);
		f.note(232, 100, 'PAT', { size: 14 });
		f.arrow(
			[
				[160, 330],
				[160, 390],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[265, 330],
				[265, 390],
			],
			{ heads: 'both' },
		);

		f.handwrite(16, 584, 'Every guardrail runs in here,', { size: 17 });
		f.handwrite(16, 608, 'none of them is in the agent’s code.', {
			size: 17,
			arrow: [[182, 566], [182, 346], 8],
		});
	},
};
