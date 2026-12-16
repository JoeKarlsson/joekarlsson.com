import { describe, expect, it } from 'vitest';
import { reviewNode } from '../src/utils/review-schema';

const film = {
	slug: 'the-little-hours',
	title: 'The Little Hours',
	year: 2017,
	date: new Date('2026-11-14'),
	director: 'Jeff Baena',
	poster: '/images/reviews/the-little-hours/poster.webp',
};

describe('review-schema', () => {
	it("marks up Joe's rating of the film, out of 5", () => {
		const node = reviewNode({ ...film, rating: 3.5 });
		expect(node['@type']).toBe('Review');
		expect(node.reviewRating).toEqual({
			'@type': 'Rating',
			ratingValue: 3.5,
			bestRating: 5,
			worstRating: 0.5,
		});
		expect(node.itemReviewed).toEqual({
			'@type': 'Movie',
			name: 'The Little Hours',
			dateCreated: '2017',
			director: [{ '@type': 'Person', name: 'Jeff Baena' }],
			image: 'https://www.joekarlsson.com/images/reviews/the-little-hours/poster.webp',
		});
		expect(node.author).toMatchObject({ name: 'Joe Karlsson' });
	});

	it('leaves the rating out of an unrated review and splits co-directors', () => {
		const node = reviewNode({ ...film, director: 'Joel Coen, Ethan Coen', poster: undefined });
		expect(node).not.toHaveProperty('reviewRating');
		expect(node.itemReviewed).toEqual(
			expect.objectContaining({
				director: [
					{ '@type': 'Person', name: 'Joel Coen' },
					{ '@type': 'Person', name: 'Ethan Coen' },
				],
			}),
		);
		expect(node.itemReviewed).not.toHaveProperty('image');
	});
});
