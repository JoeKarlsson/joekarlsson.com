import { describe, expect, it } from 'vitest';
import { withoutStillCopies } from './svg-filter-area';

describe('withoutStillCopies', () => {
	it('drops each still copy, nested groups and all, and keeps the live parts', () => {
		const html =
			'<svg><g class="anim-live"><g filter="url(#a)"></g></g>' +
			'<g class="anim-still" display="none"><g><g filter="url(#a)"></g></g></g>' +
			'<g filter="url(#b)"></g><g class="anim-still" display="none"></g></svg>';
		expect(withoutStillCopies(html)).toBe(
			'<svg><g class="anim-live"><g filter="url(#a)"></g></g><g filter="url(#b)"></g></svg>',
		);
	});

	it('fails loudly on an unclosed still copy', () => {
		expect(() => withoutStillCopies('<g class="anim-still"><g></g>')).toThrow(/Unclosed/);
	});
});
