import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { jkMark, pickSpot } from '../src/utils/watermark.mjs';

const svgs = (dir: string): string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
		entry.isDirectory()
			? svgs(join(dir, entry.name))
			: entry.name.endsWith('.svg')
				? [join(dir, entry.name)]
				: [],
	);

describe('JK watermark', () => {
	it('draws the mark at 40% with no ids, so two diagrams on a page cannot collide', () => {
		const mark = jkMark(10, 20, 38.4);
		expect(mark).toMatch(
			/^<g class="jk-mark" opacity="0.4" aria-hidden="true" transform="translate\(10 20\) scale\(0.331\)">/,
		);
		expect(mark).not.toMatch(/\bid=/);
	});

	// A new diagram needs `node scripts/watermark-diagrams.mjs <file>` (DECISIONS 2026-11-24)
	it('is in every diagram SVG, once', () => {
		const missing = svgs('public/images').filter(
			(file) => readFileSync(file, 'utf8').match(/class="jk-mark"/g)?.length !== 1,
		);
		expect(missing).toEqual([]);
	});
});

describe('where the watermark goes', () => {
	const spot = (order: number, busy: number, near: number, inside: number) => ({
		order,
		busy,
		near,
		inside,
	});

	it('takes a clear spot when there is one, at the largest size first', () => {
		const clear = spot(2, 0, 0, 0);
		expect(
			pickSpot([
				() => [spot(1, 0.2, 40, 90), clear],
				() => {
					throw new Error('measured a smaller size it did not need');
				},
			]),
		).toEqual({ spot: clear, note: null });
	});

	// The Babel Strip decades scatter: dots fill the plot, and the only empty room is the strip
	// between the frame and the 100% gridline, where the margin always reaches one of them
	it('in a dense chart, puts the mark in an empty tight gap instead of on the data', () => {
		const onDot = spot(1, 0.004, 0, 3);
		const tight = spot(5, 0.03, 12, 0);
		const tighter = spot(4, 0.05, 30, 0);
		expect(pickSpot([() => [onDot, spot(2, 0.2, 50, 60)], () => [onDot, tighter, tight]])).toEqual({
			spot: tight,
			note: 'tight spot; the mark sits close to something',
		});
	});

	it('falls back to the least busy spot, and says so, when nothing is empty', () => {
		const least = spot(3, 0.02, 9, 4);
		expect(pickSpot([() => [spot(1, 0.3, 9, 50), least], () => [spot(1, 0.2, 9, 30)]])).toEqual({
			spot: least,
			note: 'busy 0.02; the mark covers part of the figure',
		});
	});
});
