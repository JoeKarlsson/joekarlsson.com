export const alt =
	'DBeaver connects to CData Connect AI over JDBC, and an AI agent (any MCP client) connects to the same Connect AI account over MCP with read-only tools. Connect AI reaches Salesforce, NetSuite, Jira and Zendesk, so both see the same apps with the same email and token.';

const APPS = [
	['salesforce', 'Salesforce'],
	['netsuite', 'NetSuite'],
	['jira', 'Jira'],
	['zendesk', 'Zendesk'],
];

/** An app as its logo with its name under it. */
function app(f, mark, name, cx, y) {
	f.logo(mark, cx - f.logoWidth(mark, 28) / 2, y, 28);
	f.text(cx, y + 32, name, { size: 14, weight: 600 });
}

export const desktop = {
	height: 470,
	draw(f) {
		f.box({
			x: 60,
			y: 24,
			w: 210,
			h: 66,
			kind: 'chalk',
			label: 'DBeaver',
			logo: 'dbeaver',
			size: 18,
		});
		f.box({
			x: 370,
			y: 24,
			w: 210,
			h: 66,
			kind: 'outline',
			label: 'AI agent',
			sub: 'any MCP client',
			icon: 'bot',
			size: 18,
		});
		f.arrow(
			[
				[165, 92],
				[165, 196],
			],
			{ heads: 'both' },
		);
		f.note(177, 150, 'JDBC');
		f.arrow(
			[
				[475, 92],
				[475, 196],
			],
			{ heads: 'both' },
		);
		f.note(487, 140, 'MCP,');
		f.note(487, 160, 'read-only tools');
		f.box({
			x: 120,
			y: 198,
			w: 400,
			h: 96,
			kind: 'chalk',
			wordmark: 'connect-ai',
			sub: 'one account, one email and token',
		});
		const centers = [110, 250, 390, 530];
		centers.forEach((cx) =>
			f.arrow(
				[
					[320, 296],
					[320, 328],
					[cx, 328],
					[cx, 360],
				],
				{ heads: 'both' },
			),
		);
		APPS.forEach(([mark, name], i) => app(f, mark, name, centers[i], 382));
		f.note(320, 448, 'Each app shows up as its own catalog of tables', { anchor: 'middle' });
	},
};

export const phone = {
	height: 560,
	draw(f) {
		f.box({
			x: 16,
			y: 20,
			w: 156,
			h: 96,
			kind: 'chalk',
			label: 'DBeaver',
			logo: 'dbeaver',
			size: 15,
			stack: true,
		});
		f.box({
			x: 188,
			y: 20,
			w: 156,
			h: 96,
			kind: 'outline',
			label: 'AI agent',
			sub: 'any MCP client',
			icon: 'bot',
			size: 15,
			stack: true,
		});
		f.arrow(
			[
				[94, 118],
				[94, 216],
			],
			{ heads: 'both' },
		);
		f.note(104, 172, 'JDBC', { size: 14 });
		f.arrow(
			[
				[266, 118],
				[266, 216],
			],
			{ heads: 'both' },
		);
		f.note(276, 160, 'MCP,', { size: 14 });
		f.note(276, 178, 'read-only', { size: 14 });
		f.box({
			x: 16,
			y: 218,
			w: 328,
			h: 110,
			kind: 'chalk',
			wordmark: 'connect-ai',
			sub: ['one account,', 'one email and token'],
		});
		const centers = [52, 137, 223, 308];
		centers.forEach((cx) =>
			f.arrow(
				[
					[180, 330],
					[180, 356],
					[cx, 356],
					[cx, 384],
				],
				{ heads: 'both' },
			),
		);
		APPS.forEach(([mark, name], i) => app(f, mark, name, centers[i], 406));
		f.note(180, 486, 'Each app shows up as', { anchor: 'middle', size: 14 });
		f.note(180, 506, 'its own catalog of tables', { anchor: 'middle', size: 14 });
	},
};
