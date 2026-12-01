import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import tsParser from '@typescript-eslint/parser';
import eslintPluginAstro from 'eslint-plugin-astro';

export default [
	js.configs.recommended,
	...tseslint.configs.recommended,
	...eslintPluginAstro.configs.recommended,
	{
		files: ['*.astro', '**/*.astro'],
		languageOptions: {
			parserOptions: {
				parser: tsParser,
				extraFileExtensions: ['.astro'],
			},
		},
	},
	{
		files: ['**/*.astro/*.js', '*.astro/*.js'],
		languageOptions: {
			parser: tsParser,
		},
	},
	{
		ignores: [
			'dist/',
			'.astro/',
			'node_modules/',
			'.lighthouseci/',
			'.claude/worktrees/',
			// Third-party files copied unchanged, under their own licenses (SOURCES.md)
			'.claude/skills/*/vendor/',
			// Git-ignored originals and one-off render scripts (.gitignore); never shipped
			'media-sources/',
			// Local mockups, ignored by Joe's global gitignore; never committed
			'.mockups/',
		],
	},
	{
		// Code that runs in the browser. Pages enforce Trusted Types (src/integrations/script-csp.mjs),
		// so an HTML string written into the DOM throws on the live site, while e2e, which runs
		// on the dev server without that policy, passes. Build DOM with createElement and textContent.
		files: ['src/scripts/**', 'src/components/**', 'src/layouts/**', 'src/pages/**'],
		rules: {
			'no-restricted-properties': [
				'error',
				...['innerHTML', 'outerHTML', 'insertAdjacentHTML'].map((property) => ({
					property,
					message:
						'Trusted Types blocks HTML strings on the live site; use createElement and textContent.',
				})),
			],
			'no-restricted-syntax': [
				'error',
				{
					selector:
						"CallExpression[callee.object.name='document'][callee.property.name=/^write(ln)?$/]",
					message: 'Trusted Types blocks document.write on the live site.',
				},
			],
		},
	},
	{
		rules: {
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/ban-ts-comment': [
				'error',
				{ 'ts-nocheck': 'allow-with-description', minimumDescriptionLength: 10 },
			],
			'no-console': 'error',
			// Response is a global in Astro endpoints
			'no-undef': 'off',
			'prefer-const': 'error',
		},
	},
	{
		// Command-line scripts: the console is their output
		files: ['scripts/**', '.claude/skills/*/scripts/**'],
		rules: { 'no-console': 'off' },
	},
	{
		// Excuse comments let half-built code pass review (~/.claude/knowledge/excuse-comments.md).
		// Finish the code; if that's too big, file an issue and link it in the comment, under an
		// `eslint-disable-next-line no-warning-comments -- #N`. Never bulk-suppress a new hit.
		rules: {
			'no-warning-comments': [
				'error',
				{
					location: 'anywhere',
					terms: [
						'todo',
						'fixme',
						'xxx',
						'for now',
						'temporary',
						'temporarily',
						'placeholder',
						'stopgap',
						'quick fix',
						'quick hack',
						'hack',
						'hacky',
						'kludge',
						'band-aid',
						'good enough',
						'not implemented',
						'not yet implemented',
					],
				},
			],
		},
	},
];
