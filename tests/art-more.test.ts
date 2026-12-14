import { describe, expect, it } from 'vitest';
import { morePieces, type ArtPiece } from '../src/data/art';

const piece = (slug: string, year: number, category = 'crop-art') =>
	({ slug, year, category }) as ArtPiece;

describe('morePieces', () => {
	const pieces = [
		piece('new-2027', 2027),
		piece('new-2026', 2026),
		piece('same-a', 2025),
		piece('me', 2025),
		piece('same-b', 2025),
		piece('old-2023', 2023),
		piece('painting', 2025, 'painting'),
	];
	const me = pieces[3];
	const slugs = (count: number) => morePieces(me, count, pieces).map((p) => p.slug);

	it('puts the same year first, then the nearest newer year, then older', () => {
		expect(slugs(6)).toEqual(['same-a', 'same-b', 'new-2026', 'new-2027', 'old-2023']);
	});

	it('stops at the count and never lists the piece itself or another category', () => {
		expect(slugs(3)).toEqual(['same-a', 'same-b', 'new-2026']);
	});
});
