import { afterEach, describe, expect, it, vi } from 'vitest';
import { tappedChartDot, tipLines } from '../src/scripts/chart-tips';

describe('tappedChartDot', () => {
	afterEach(() => vi.restoreAllMocks());

	// performance.now() counts from page load, so a click in the first 600ms used to read as a
	// dot tap and the lightbox ignored it (the flaky "enlarged collage" e2e test)
	it('is false before any dot was tapped, even right after the page loads', () => {
		vi.spyOn(performance, 'now').mockReturnValue(100);
		expect(tappedChartDot()).toBe(false);
	});
});

describe('tipLines', () => {
	it('reads the script-vs-screen record as rating and share kept', () => {
		expect(tipLines(['Jaws', '1975', '8.1', '26'])).toEqual([
			'IMDb rating 8.1',
			'26% of the script kept',
		]);
	});

	it('leaves out the rating when the record has none', () => {
		expect(tipLines(['Jaws', '1975', '', '26'])).toEqual(['26% of the script kept']);
	});

	it('shows lines as written when the third field is not a number', () => {
		expect(tipLines(['Fight Club', '1999', 'IMDb 8.8, Metascore 67', 'Fails (readers)'])).toEqual([
			'IMDb 8.8, Metascore 67',
			'Fails (readers)',
		]);
	});
});
