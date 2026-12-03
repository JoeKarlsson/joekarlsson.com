import { describe, expect, it } from 'vitest';

import { timeline } from '../scripts/animated-svg/page.mjs';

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
});
