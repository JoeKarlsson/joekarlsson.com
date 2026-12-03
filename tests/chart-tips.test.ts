import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	sliderName,
	spoken,
	steppedIndex,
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

describe('sliderName', () => {
	it('names each chart slider from its own alt text, so two on a page differ', () => {
		expect(
			sliderName(
				"Scatter chart of 2,112 films: the share of the script's dialogue said word for word on screen, against IMDb rating.",
			),
		).toBe('Scatter chart of 2,112 films');
		expect(sliderName('Dot chart: the correlation between kept and rating, by genre. More.')).toBe(
			'The correlation between kept and rating',
		);
		expect(sliderName('')).toBe('Chart');
	});

	it("uses the chart's own name when it gives one", () => {
		expect(sliderName('Grid of minutes of speech in eight languages.', 'Minutes by decade')).toBe(
			'Minutes by decade',
		);
		expect(sliderName('Dot chart: shares, by decade.', '  ')).toBe('Shares');
	});
});

describe('steppedIndex', () => {
	it('steps one dot with the arrows and stops at the ends', () => {
		expect(steppedIndex('ArrowRight', 0, 3)).toBe(1);
		expect(steppedIndex('ArrowLeft', 0, 3)).toBe(0);
		expect(steppedIndex('ArrowUp', 2, 3)).toBe(2);
		expect(steppedIndex('ArrowDown', 1, 3)).toBe(0);
	});

	it('jumps ten with Page Up and Page Down, and to the ends with Home and End', () => {
		expect(steppedIndex('PageUp', 5, 100)).toBe(15);
		expect(steppedIndex('PageDown', 5, 100)).toBe(0);
		expect(steppedIndex('End', 5, 100)).toBe(99);
		expect(steppedIndex('Home', 5, 100)).toBe(0);
	});

	it('ignores other keys, so Tab and Enter keep their usual jobs', () => {
		expect(steppedIndex('Tab', 1, 3)).toBeNull();
		expect(steppedIndex('Enter', 1, 3)).toBeNull();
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

	it('reads the card as one line for a screen reader', () => {
		expect(spoken(['Jaws', '1975', '8.1', '26'])).toBe(
			'Jaws (1975). IMDb rating 8.1. 26% of the script kept',
		);
	});

	it('shows lines as written when the third field is not a number', () => {
		expect(tipLines(['Fight Club', '1999', 'IMDb 8.8, Metascore 67', 'Fails (readers)'])).toEqual([
			'IMDb 8.8, Metascore 67',
			'Fails (readers)',
		]);
	});
});
