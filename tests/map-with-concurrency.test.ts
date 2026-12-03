import { describe, expect, it } from 'vitest';
import { mapWithConcurrency } from '../src/integrations/map-with-concurrency.mjs';

describe('mapWithConcurrency', () => {
	it('keeps the input order and never runs more than the limit at once', async () => {
		let running = 0;
		let most = 0;
		const results = await mapWithConcurrency([30, 5, 20, 1, 10], 2, async (ms: number) => {
			running++;
			most = Math.max(most, running);
			await new Promise((resolve) => setTimeout(resolve, ms));
			running--;
			return ms * 2;
		});
		expect(results).toEqual([60, 10, 40, 2, 20]);
		expect(most).toBe(2);
	});

	it('rejects when one item fails', async () => {
		await expect(
			mapWithConcurrency([1, 2, 3], 2, async (n: number) => {
				if (n === 2) throw new Error('two');
				return n;
			}),
		).rejects.toThrow('two');
	});
});
