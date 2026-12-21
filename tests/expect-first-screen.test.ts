import { describe, expect, it } from 'vitest';
import { withFirstScreenExpect } from '../src/integrations/expect-first-screen.mjs';

const head =
	'<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>';

describe('expect-first-screen', () => {
	it('holds first paint for the nav and the section header, right after the viewport meta', () => {
		const html = withFirstScreenExpect(
			`${head}<body><nav id="main-nav"></nav><header id="first-screen"></header>`,
		);
		expect(html).toContain(
			'<meta name="viewport" content="width=device-width"><link rel="expect" href="#main-nav" blocking="render"><link rel="expect" href="#first-screen" blocking="render">',
		);
	});

	it('never waits for an element the page lacks, which would hold paint until the whole page parsed', () => {
		const html = withFirstScreenExpect(`${head}<body><nav id="main-nav"></nav>`);
		expect(html).toContain('href="#main-nav"');
		expect(html).not.toContain('href="#first-screen"');
		expect(withFirstScreenExpect(`${head}<body></body>`)).not.toContain('rel="expect"');
	});

	it('adds each block once', () => {
		const once = withFirstScreenExpect(`${head}<body><nav id="main-nav"></nav>`);
		expect(withFirstScreenExpect(once)).toBe(once);
	});

	it('fails loudly on a page with no viewport meta to anchor to', () => {
		expect(() => withFirstScreenExpect('<head></head><nav id="main-nav"></nav>')).toThrow(
			/viewport/,
		);
	});
});
