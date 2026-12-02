/**
 * A review's share card: its backdrop, else the first frame in the review, else the film's
 * poster. Joe, 2026-12-02: a review whose film had no backdrop anywhere the importer looked
 * shared the site's generic pink card, "we have lots of images to choose from".
 * @param {{ heroImage?: string; poster?: string; slug: string }} review the review's front matter
 * @param {string} [body] the review's Markdown
 * @returns {string | undefined}
 */
export function reviewShareImage({ heroImage, poster, slug }, body = '') {
	const frame = body.match(new RegExp(`\\]\\((/images/reviews/${slug}/[^)\\s]+\\.webp)`))?.[1];
	return heroImage ?? frame ?? poster;
}
