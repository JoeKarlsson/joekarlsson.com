// SEO_TITLE_MAX in src/content.config.ts, which tests can't import (it loads astro:content)
const SEO_TITLE_MAX = 45;

/**
 * A review's browser tab and search title, before " | Joe Karlsson", when it fits SEO_TITLE_MAX.
 * `watched` (e.g. "Nov 2026") marks a rewatch, which shares its film's title with the first review,
 * so it drops the year before the date. undefined means none fits: the page uses its full title,
 * or the review sets its own seoTitle.
 */
export function reviewSeoTitle(title: string, year: number, watched?: string): string | undefined {
	const candidates = watched
		? [`${title} (${year}), rewatched ${watched}`, `${title}, rewatched ${watched}`]
		: [`${title} (${year}) review`];
	return candidates.find((t) => t.length <= SEO_TITLE_MAX);
}
