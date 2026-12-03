import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pct } from '../scripts/diagrams/best-picture-languages/_chart.mjs';

const DIR = 'scripts/diagrams/best-picture-languages';

describe('pct', () => {
	it('never rounds a film that is mostly but not all foreign up to 100%', () => {
		expect(pct(0.995)).toBe('>99%');
		expect(pct(0.99)).toBe('99%');
		expect(pct(1)).toBe('100%');
		expect(pct(0.004)).toBe('<1%');
	});
});

describe('best-picture-languages alt text', () => {
	// The page shows the markdown alt; the figure's exported alt drifted from it once
	it("matches each figure's exported alt", async () => {
		const md = readFileSync('src/content/blog/best-picture-languages.md', 'utf8');
		const figures = readdirSync(DIR).filter((f) => f.endsWith('.mjs') && !f.startsWith('_'));
		for (const file of figures) {
			const name = file.replace(/\.mjs$/, '');
			const { alt } = await import(/* @vite-ignore */ `../${DIR}/${file}`);
			const shown = md.match(
				new RegExp(`!\\[([^\\]]*)\\]\\(/images/blog/best-picture-languages/${name}\\.svg\\)`),
			)?.[1];
			expect(shown, name).toBe(alt);
		}
	});
});
