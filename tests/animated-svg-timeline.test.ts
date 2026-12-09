import { describe, expect, it } from 'vitest';

import { finishedAt, inlineSiteImages, timeline } from '../scripts/animated-svg/page.mjs';

describe('a collage piece linked by site path', () => {
	it('is inlined from public/, and a path with no file is left alone', () => {
		const out = inlineSiteImages(
			'<image href="/favicon-16x16.png"/><image href="/images/no-such.webp"/>',
		);
		expect(out).toMatch(/^<image href="data:image\/png;base64,[A-Za-z0-9+/]+=*"\/>/);
		expect(out).toContain('href="/images/no-such.webp"');
	});
});

describe('timeline of an animated SVG', () => {
	it('ends at the last begin + run, counting repeats and one run of a forever loop', () => {
		expect(
			timeline(`<svg>
				<animate attributeName="width" values="0;76" dur="10s" fill="freeze"/>
				<animate attributeName="opacity" values="0;1" begin="1.2s" dur="500ms" repeatCount="3"/>
				<animate attributeName="x" values="0;1" begin="0.5s" dur="2s" repeatDur="11s"/>
			</svg>`),
		).toEqual({ end: 11.5, loops: false });
		expect(
			timeline(`<svg><animate attributeName="x" values="0;1" begin="1s" dur="4s" repeatCount="indefinite"/>
				<animate attributeName="seed" values="1;2" dur="0.5s" repeatCount="indefinite"/></svg>`),
		).toEqual({ end: 5, loops: true });
		expect(timeline('<svg><rect/></svg>')).toEqual({ end: 0, loops: false });
	});

	it('refuses a begin it cannot time from the markup', () => {
		expect(() =>
			timeline('<svg><animate attributeName="x" begin="click" dur="1s"/></svg>'),
		).toThrow(/Can't time begin="click"/);
	});

	it('finishes a one-shot at its end, a loop a hair before it wraps, and refuses an untimed animation', () => {
		expect(
			finishedAt('<svg><animate attributeName="width" dur="10s" fill="freeze"/></svg>', 'a'),
		).toBe(10);
		expect(
			finishedAt('<svg><animate attributeName="x" dur="4s" repeatCount="indefinite"/></svg>', 'b'),
		).toBeCloseTo(3.99);
		expect(finishedAt('<svg><rect/></svg>', 'c')).toBe(0);
		expect(() => finishedAt('<svg><set attributeName="x" to="1"/></svg>', 'd.svg')).toThrow(
			/d\.svg: animated, but its animations have no measurable end/,
		);
	});
});
