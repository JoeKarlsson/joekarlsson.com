import { describe, expect, it } from 'vitest';
import { heroPreloadTag, withHeroPreload } from '../src/integrations/hero-preload.mjs';

const page = (body: string, head = '') =>
	`<!doctype html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />${head}</head><body>${body}</body></html>`;

describe('hero preload', () => {
	it('preloads the first high-priority image with its srcset and sizes', () => {
		const html = page(
			'<img src="/a.webp" loading="lazy"><img srcset="/b.400w.webp 400w, /b.webp 1200w" src="/b.webp" sizes="100vw" fetchpriority="high">',
		);
		expect(heroPreloadTag(html)).toBe(
			'<link rel="preload" as="image" fetchpriority="high" href="/b.webp" imagesrcset="/b.400w.webp 400w, /b.webp 1200w" imagesizes="100vw">',
		);
	});

	it('places the preload right after the viewport meta', () => {
		const out = withHeroPreload(
			page('<img src="/h.webp" fetchpriority="high">', '<style>big{}</style>'),
		);
		expect(out).toMatch(
			/initial-scale=1" \/><link rel="preload" as="image" fetchpriority="high" href="\/h.webp"><style>/,
		);
	});

	it('skips an image inside a <picture>, whose source the browser picks', () => {
		const html = page(
			'<picture><source srcset="/p.avif" type="image/avif"><img src="/p.jpg" fetchpriority="high"></picture>',
		);
		expect(heroPreloadTag(html)).toBeNull();
	});

	it('preloads both sides of a <picture> that picks by screen width', () => {
		const html = page(
			'<picture><source media="(min-width: 768px)" srcset="/wide.webp"><img src="/narrow.webp" fetchpriority="high"></picture>',
		);
		expect(heroPreloadTag(html)).toBe(
			'<link rel="preload" as="image" fetchpriority="high" href="/wide.webp" media="(min-width: 768px)">' +
				'<link rel="preload" as="image" fetchpriority="high" href="/narrow.webp" media="not all and (min-width: 768px)">',
		);
	});

	it("falls back to a header video's poster", () => {
		const html = page(
			'<video src="/clip.mp4" data-phone-still poster="/still.webp" preload="none"></video>',
		);
		expect(heroPreloadTag(html)).toBe(
			'<link rel="preload" as="image" fetchpriority="high" href="/still.webp">',
		);
	});

	it('preloads a header poster hidden on phones only for wider screens', () => {
		const html = page(
			'<header class="grid"><div class="contents max-md:hidden"><video data-phone-still poster="/desk.webp"></video></div><div><h1>About</h1></div></header>',
		);
		expect(heroPreloadTag(html)).toBe(
			'<link rel="preload" as="image" fetchpriority="high" href="/desk.webp" media="(min-width: 768px)">',
		);
	});

	it('ignores a high-priority image mentioned in the head', () => {
		const html = page(
			'<p>no pictures</p>',
			'<script>"<img src=/x.webp fetchpriority=\\"high\\">"</script>',
		);
		expect(withHeroPreload(html)).toBe(html);
	});

	it('leaves a page that already preloads an image alone', () => {
		const html = page(
			'<img src="/h.webp" fetchpriority="high">',
			'<link rel="preload" as="image" href="/other.webp">',
		);
		expect(withHeroPreload(html)).toBe(html);
	});
});
