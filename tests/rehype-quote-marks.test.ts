import { describe, expect, it } from 'vitest';
import rehypeQuoteMarks from '../src/plugins/rehype-quote-marks.mjs';

type Node = {
	type: string;
	tagName?: string;
	properties?: Record<string, unknown>;
	children?: Node[];
	value?: string;
};
const text = (value: string): Node => ({ type: 'text', value });
const el = (tagName: string, children: Node[], properties: Record<string, unknown> = {}): Node => ({
	type: 'element',
	tagName,
	properties,
	children,
});

describe('rehype-quote-marks', () => {
	type Transform = (root: Node, file?: object) => void;
	const run = (root: Node) => (rehypeQuoteMarks() as Transform)(root);

	it('hangs a mark on a quotation and drops its own marks', () => {
		const quote = el('blockquote', [
			el('p', [text('“Ship the '), el('em', [text('ugly')]), text(' pot.”')]),
			el('p', [text('From Orland')]),
		]);
		run({ type: 'root', children: [quote] });
		expect(quote.properties!.className).toEqual(['quote']);
		expect(quote.children![0].properties!.className).toEqual(['quote-mark']);
		expect(quote.children![1].children!.map((c) => c.value ?? 'em')).toEqual([
			'Ship the ',
			'em',
			' pot.',
		]);
	});

	it('leaves a quote that would keep an unpaired mark', () => {
		for (const words of ['“Ship it,” she said.', '“Ship it,” she said, “today.”', '“Ship it,']) {
			const quote = el('blockquote', [el('p', [text(words)])]);
			run({ type: 'root', children: [quote] });
			expect(quote.properties!.className).toBeUndefined();
		}
	});

	it('marks a long quote so it stays roman', () => {
		const quote = el('blockquote', [el('p', [text(`“${'word '.repeat(61).trim()}.”`)])]);
		run({ type: 'root', children: [quote] });
		expect(quote.properties!.className).toEqual(['quote', 'long']);
	});

	it('leaves a note alone', () => {
		const note = el('blockquote', [el('p', [text('Note: this uses mock data')])]);
		run({ type: 'root', children: [note] });
		expect(note.properties!.className).toBeUndefined();
		expect(note.children).toHaveLength(1);
	});
});
