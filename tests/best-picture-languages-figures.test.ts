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

describe('script chart hover cards', () => {
	// The share is by subtitle time, so Braveheart's 11 tagged lines read as 0% without the count
	it('say how many lines a 0% script tags', () => {
		const svg = readFileSync('public/images/blog/best-picture-languages/chart-scripts.svg', 'utf8');
		expect(svg).toContain(
			'Braveheart|1995|script marks 0% (11 tagged lines, none matched to a subtitle)',
		);
		expect(svg).toContain('Witness|1985|script marks 0%|');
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
