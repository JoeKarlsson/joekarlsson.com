import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// A chart drawn from a data file computes its alt text from that data. The page shows the
// markdown's alt instead, so a hand edit there can state a number the data doesn't support
// (2026-12-03: the script-vs-screen scatter's alt said every band spans "more than a full
// point" when three of five didn't). The markdown alt must be the chart's own.

const DIAGRAMS = 'scripts/diagrams';
const readsData = (source: string) => /readFileSync|from '\.\/_chart\.mjs'/.test(source);

function markdownFiles(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return markdownFiles(path);
		return /\.mdx?$/.test(entry.name) ? [path] : [];
	});
}

const content = markdownFiles('src/content').map((path) => ({
	path,
	text: readFileSync(path, 'utf8'),
}));

const charts = readdirSync(DIAGRAMS, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.flatMap(({ name: slug }) =>
		readdirSync(join(DIAGRAMS, slug))
			.filter((file) => file.endsWith('.mjs') && !file.startsWith('_'))
			.filter((file) => readsData(readFileSync(join(DIAGRAMS, slug, file), 'utf8')))
			.map((file) => ({ slug, name: file.slice(0, -4) })),
	);

describe('data charts: the markdown alt is the one the chart computes', () => {
	it('finds the data charts', () => {
		expect(charts.length).toBeGreaterThan(10);
	});

	for (const { slug, name } of charts) {
		const image = `/${slug}/${name}.svg)`;
		const uses = content.filter(({ text }) => text.includes(image));
		if (!uses.length) continue;
		it(`${slug}/${name}`, async () => {
			const source = readFileSync(join(DIAGRAMS, slug, `${name}.mjs`), 'utf8');
			// A fixed string would pass the match below while its numbers drift from the data
			expect(source, 'build the alt from the data, not a fixed string').not.toMatch(
				/export const alt =\s*(?:'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`$\\]|\\.)*`);/,
			);
			const { alt } = await import(pathToFileURL(join(DIAGRAMS, slug, `${name}.mjs`)).href);
			for (const { path, text } of uses) {
				const pattern = new RegExp(
					`!\\[([^\\]]*)\\]\\(/images/[a-z]+${image.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
					'g',
				);
				for (const [, written] of text.matchAll(pattern)) {
					expect(written, `${path}: copy the alt from ${DIAGRAMS}/${slug}/${name}.mjs`).toBe(alt);
				}
			}
		});
	}
});

describe('inWords', () => {
	it('spells out counts the way the alt text does', async () => {
		const { inWords } = await import(
			pathToFileURL(join(DIAGRAMS, 'sentence-length-semicolons-punctuation/_chart.mjs')).href
		);
		expect([0, 9, 13, 20, 82, 99].map(inWords)).toEqual([
			'zero',
			'nine',
			'thirteen',
			'twenty',
			'eighty-two',
			'ninety-nine',
		]);
	});
});
