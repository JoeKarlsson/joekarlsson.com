import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	type Mark,
	minuteLine,
	nearestPoint,
	tappedChartDot,
	tipLines,
} from '../src/scripts/chart-tips';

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

describe('nearestPoint', () => {
	const rect: Mark = { kind: 'rect', x: 10, y: 10, w: 20, h: 4, tip: [] };
	it('is the pointer itself inside a rect, so a strip row or bar is hit anywhere on it', () => {
		expect(nearestPoint(rect, 15, 12)).toEqual([15, 12]);
	});
	it('clamps to the rect edge from outside', () => {
		expect(nearestPoint(rect, 40, 0)).toEqual([30, 10]);
	});
	it('drops onto a line segment, clamped at its ends', () => {
		const line: Mark = { kind: 'line', x: 0, y: 0, w: 10, h: 0, tip: [] };
		expect(nearestPoint(line, 5, 3)).toEqual([5, 0]);
		expect(nearestPoint(line, 20, 3)).toEqual([10, 0]);
	});
});

describe('minuteLine', () => {
	const strip: Mark = {
		kind: 'rect',
		x: 0,
		y: 0,
		w: 40,
		h: 2,
		tip: [],
		minutes: 'e.dd',
		langs: new Map([
			['e', 'English'],
			['d', 'German'],
		]),
	};
	it('names the language of the minute under the pointer', () => {
		expect(minuteLine(strip, 35)).toBe('Minute 4: German');
		expect(minuteLine(strip, 2)).toBe('Minute 1: English');
	});
	it('says when a minute has no speech', () => {
		expect(minuteLine(strip, 15)).toBe('Minute 2: no speech');
	});
	it('is nothing for a mark without minutes', () => {
		expect(minuteLine({ ...strip, minutes: undefined }, 5)).toBeNull();
	});
});
