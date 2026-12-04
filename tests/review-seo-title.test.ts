import { describe, expect, it } from 'vitest';
import { reviewSeoTitle } from '../src/utils/review-seo-title';

describe('reviewSeoTitle', () => {
	it('names a film with its year', () => {
		expect(reviewSeoTitle('Flow', 2024)).toBe('Flow (2024) review');
		expect(
			reviewSeoTitle('Holiday Ever After: A Disney World Wish Come True', 2026),
		).toBeUndefined();
	});

	// 2026-12-04: "The Sheep Detectives (2026), rewatched Nov 2026 | Joe Karlsson" ran 62 characters
	it('drops a rewatch title’s year before going over the limit', () => {
		expect(reviewSeoTitle('Heat', 1995, 'Nov 2026')).toBe('Heat (1995), rewatched Nov 2026');
		expect(reviewSeoTitle('The Sheep Detectives', 2026, 'Nov 2026')).toBe(
			'The Sheep Detectives, rewatched Nov 2026',
		);
		expect(reviewSeoTitle('The Last Black Man in San Francisco', 2019, 'Dec 2019')).toBeUndefined();
	});
});
