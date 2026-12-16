// schema.org Review JSON-LD for a film review, so Google can show Joe's stars on a film search
// (review snippets support Movie as itemReviewed). Only Joe's own rating goes in: Google's
// guidelines forbid marking up ratings aggregated from other sites, so letterboxdAverage stays out.
import { SITE_URL } from '../consts';

export interface ReviewedFilm {
	slug: string;
	title: string;
	year: number;
	date: Date;
	rating?: number;
	director?: string;
	poster?: string;
}

export function reviewNode({ slug, title, year, date, rating, director, poster }: ReviewedFilm) {
	const url = `${SITE_URL}/reviews/${slug}/`;
	const directors = (director ?? '').split(', ').filter(Boolean);
	return {
		'@type': 'Review',
		'@id': `${url}#review`,
		url,
		datePublished: date.toISOString(),
		author: {
			'@type': 'Person',
			'@id': `${SITE_URL}/#/schema/person`,
			name: 'Joe Karlsson',
			url: SITE_URL,
		},
		itemReviewed: {
			'@type': 'Movie',
			name: title,
			dateCreated: String(year),
			...(directors.length > 0
				? { director: directors.map((name) => ({ '@type': 'Person', name })) }
				: {}),
			...(poster ? { image: `${SITE_URL}${poster}` } : {}),
		},
		// Letterboxd stars run 0.5 to 5 in halves
		...(rating
			? {
					reviewRating: { '@type': 'Rating', ratingValue: rating, bestRating: 5, worstRating: 0.5 },
				}
			: {}),
	};
}
