import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	cardModel,
	lensPlacement,
	type Mark,
	markSpot,
	minuteAt,
	nearestPoint,
	sliderName,
	spoken,
	steppedIndex,
	tappedChartDot,
	tipLines,
} from '../src/scripts/chart-tips';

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
	it('steps one mark with the arrows, Right and Up forward, and stops at the ends', () => {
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

describe('spoken', () => {
	it('reads the card as one line for a screen reader', () => {
		expect(spoken(['Jaws', '1975', '8.1', '26'])).toBe(
			'Jaws (1975). IMDb rating 8.1. 26% of the script kept',
		);
	});
	it('leaves out empty brackets when a record has no year', () => {
		expect(spoken(['English', '', '53.3% of minutes'])).toBe('English. 53.3% of minutes');
	});
});

describe('markSpot', () => {
	it('rings a rect at its middle and a line at its midpoint', () => {
		expect(markSpot({ kind: 'rect', x: 10, y: 10, w: 20, h: 4, tip: [] })).toEqual([20, 12]);
		expect(markSpot({ kind: 'line', x: 0, y: 0, w: 10, h: 6, tip: [] })).toEqual([5, 3]);
		expect(markSpot({ kind: 'point', x: 3, y: 4, w: 0, h: 0, tip: [] })).toEqual([3, 4]);
	});
});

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

describe('minuteAt', () => {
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
	it('names the minute under the pointer and its language', () => {
		expect(minuteAt(strip, 35)).toEqual({ index: 3, name: 'German' });
		expect(minuteAt(strip, 2)).toEqual({ index: 0, name: 'English' });
	});
	it('says when a minute has no speech', () => {
		expect(minuteAt(strip, 15)).toEqual({ index: 1, name: 'no speech' });
	});
	it('is nothing for a mark without minutes', () => {
		expect(minuteAt({ ...strip, minutes: undefined }, 5)).toBeNull();
	});
});

describe('cardModel', () => {
	it('puts the first number up front and turns minute lines into bars scaled to the largest', () => {
		const card = cardModel([
			'Inglourious Basterds',
			'2009',
			'53.3% not in English',
			'German 24.2 min',
			'French 12.1 min',
		]);
		expect(card.big).toEqual({ value: '53.3%', label: 'not in English' });
		expect(card.rows).toEqual([
			{ kind: 'bar', label: 'German', value: '24.2 min', frac: 1 },
			{ kind: 'bar', label: 'French', value: '12.1 min', frac: 0.5 },
		]);
	});
	it('turns "title (language, n%)" lines into bars of n%', () => {
		const card = cardModel([
			'2024 Oscars',
			'2023 releases',
			'3 mostly in another language',
			'Past Lives (Korean, 63%)',
		]);
		expect(card.big?.value).toBe('3');
		expect(card.rows).toEqual([
			{ kind: 'bar', label: 'Past Lives', value: 'Korean 63%', frac: 0.63 },
		]);
	});
	it('reads a number with a unit alone, and colon-separated minutes', () => {
		const card = cardModel(['German', '1970s', '9 min', 'Patton: 5.5 min']);
		expect(card.big).toEqual({ value: '9 min', label: '' });
		expect(card.rows[0]).toMatchObject({ kind: 'bar', label: 'Patton', value: '5.5 min' });
	});
	it('keeps the script-vs-screen record readable as text, with no big number', () => {
		const card = cardModel(['Jaws', '1975', '8.1', '26']);
		expect(card.big).toBeUndefined();
		expect(card.rows).toEqual([
			{ kind: 'text', text: 'IMDb rating 8.1' },
			{ kind: 'text', text: '26% of the script kept' },
		]);
	});
});

describe('lensPlacement', () => {
	it('lays a tall copy over a strip row too thin to scrub', () => {
		expect(lensPlacement({ left: 50, top: 300, width: 500, height: 2 }, 900)).toEqual({
			left: 50,
			top: 290,
			width: 500,
		});
	});
	it('goes above the row near the bottom of the viewport', () => {
		expect(lensPlacement({ left: 50, top: 890, width: 500, height: 2 }, 900)?.top).toBe(864);
	});
	it('stays away for rows already big enough to read', () => {
		expect(lensPlacement({ left: 50, top: 300, width: 500, height: 26 }, 900)).toBeNull();
	});
});
