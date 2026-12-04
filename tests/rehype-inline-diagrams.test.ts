import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import rehypeInlineDiagrams from '../src/plugins/rehype-inline-diagrams.mjs';

type HastNode = {
	type: string;
	tagName?: string;
	value?: string;
	properties?: Record<string, unknown>;
	children?: HastNode[];
};

const SVG = (label: string) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" role="img" aria-label="${label}"><rect/></svg>\n`;

function publicDirWith(files: Record<string, string>): string {
	const dir = mkdtempSync(path.join(tmpdir(), 'diagrams-'));
	for (const [file, content] of Object.entries(files)) {
		mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
		writeFileSync(path.join(dir, file), content);
	}
	return dir;
}

function paragraphWithImage(src: string, alt: string): HastNode {
	return {
		type: 'root',
		children: [
			{
				type: 'element',
				tagName: 'p',
				properties: {},
				children: [{ type: 'element', tagName: 'img', properties: { src, alt }, children: [] }],
			},
		],
	};
}

function run(publicDir: string, tree: HastNode): HastNode {
	rehypeInlineDiagrams({ publicDir })(tree as never);
	return tree.children![0];
}

describe('rehype-inline-diagrams', () => {
	it('swaps the paragraph for a figure with desktop and phone SVGs, labelled with the alt', () => {
		const dir = publicDirWith({
			'images/blog/post/flow.svg': SVG('old desktop'),
			'images/blog/post/flow.phone.svg': SVG('old phone'),
		});
		const figure = run(dir, paragraphWithImage('/images/blog/post/flow.svg', 'How it "flows"'));

		expect(figure.tagName).toBe('figure');
		expect(figure.properties).toMatchObject({
			className: ['diagram'],
			dataDiagramSrc: '/images/blog/post/flow.svg',
		});
		const [wide, phone] = figure.children!;
		expect(wide.properties?.className).toEqual(['diagram-wide']);
		expect(phone.properties?.className).toEqual(['diagram-phone']);
		expect(wide.children![0].value).toContain('aria-label="How it &quot;flows&quot;"');
		expect(phone.children![0].value).not.toContain('old phone');
	});

	it('keeps dollar amounts in the alt as written', () => {
		const dir = publicDirWith({ 'images/blog/post/cost.svg': SVG('x') });
		const alt = 'Power cost: about $105 a year, then $565, and $& stays too';
		const figure = run(dir, paragraphWithImage('/images/blog/post/cost.svg', alt));
		const svg = figure.children![0].children![0].value!;
		expect(svg).toContain(`aria-label="${alt.replaceAll('&', '&amp;')}"`);
		expect(svg.match(/xmlns=/g)).toHaveLength(1);
	});

	// A focusable role="img" breaks screen readers' focus mode; chart-tips.ts adds a slider
	// next to the chart instead, so a page without the script has no dead tab stop
	it('leaves a chart with hover cards out of the tab order', () => {
		const dir = publicDirWith({
			'images/blog/post/dots.svg': SVG('x').replace(
				'<rect/>',
				'<g data-tips="Jaws|1975"><circle/></g>',
			),
		});
		const chart = run(dir, paragraphWithImage('/images/blog/post/dots.svg', 'Dots'));
		expect(chart.children![0].children![0].value).not.toMatch(/tabindex|aria-keyshortcuts/);
	});

	it('inlines only the desktop SVG when there is no phone version', () => {
		const dir = publicDirWith({ 'images/blog/post/flow.svg': SVG('x') });
		const figure = run(dir, paragraphWithImage('/images/blog/post/flow.svg', 'Flow'));
		expect(figure.children).toHaveLength(1);
	});

	it('leaves other images, and SVGs missing from public/, as they are', () => {
		const dir = publicDirWith({});
		expect(run(dir, paragraphWithImage('/images/blog/post/photo.webp', 'A photo')).tagName).toBe(
			'p',
		);
		expect(run(dir, paragraphWithImage('/images/blog/post/missing.svg', 'Gone')).tagName).toBe('p');
	});

	// Security audit run-1: the src regex allows `..`, so the path must stay in public/
	it('never inlines an SVG from outside public/', () => {
		const dir = publicDirWith({ 'public/images/a.svg': SVG('Inside') });
		writeFileSync(path.join(dir, 'secret.svg'), SVG('Outside'));
		const publicDir = path.join(dir, 'public');
		expect(run(publicDir, paragraphWithImage('/images/../../secret.svg', 'x')).tagName).toBe('p');
		expect(run(publicDir, paragraphWithImage('/images/a.svg', 'x')).tagName).toBe('figure');
	});

	// The Babel Strip post's later diagrams doubled its HTML and held back its hero on a phone
	it('inlines the first diagram and leaves later ones as images sized from their viewBox', () => {
		const dir = publicDirWith({
			'images/blog/post/first.svg': SVG('first'),
			'images/blog/post/later.svg': SVG('x').replace('0 0 10 10', '0 0 640 330'),
			'images/blog/post/later.phone.svg': SVG('x').replace('0 0 10 10', '0 0 360 700.5'),
		});
		const paragraph = (src: string) => paragraphWithImage(src, 'Later').children![0];
		const tree: HastNode = {
			type: 'root',
			children: [
				paragraph('/images/blog/post/missing.svg'),
				paragraph('/images/blog/post/first.svg'),
				paragraph('/images/blog/post/later.svg'),
			],
		};
		rehypeInlineDiagrams({ publicDir: dir })(tree as never);
		const [, first, later] = tree.children!;

		expect(first.children![0].children![0].type).toBe('raw');
		expect(later.properties).toMatchObject({ dataDiagramSrc: '/images/blog/post/later.svg' });
		const [wide, phone] = later.children!.map((div) => div.children![0]);
		expect(wide.properties).toMatchObject({
			src: '/images/blog/post/later.svg',
			alt: 'Later',
			width: 640,
			height: 330,
			loading: 'lazy',
		});
		expect(phone.properties).toMatchObject({
			src: '/images/blog/post/later.phone.svg',
			width: 360,
			height: 700.5,
		});
	});
});
