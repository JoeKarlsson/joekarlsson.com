// A page's largest picture (its LCP) is found only once the parser reaches it in <body>,
// behind the whole head: the inlined stylesheet, the inlined Anton font, the import map and
// the JSON-LD. On a phone the picture arrived ~400 ms after the HTML started (performance
// review, 2026-12-21). This preloads it from the top of <head> instead.
//
// The picture is the first <img fetchpriority="high"> (home's headshot, a listing's first
// card, a review's backdrop), or else a header video's poster (Masthead.astro), which is
// what a phone shows and what a desktop paints before the clip plays. An <img> inside a
// <picture> that picks by format is skipped: the preload could download a second copy.
// Attribute values are copied as the page has them, already escaped.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { htmlFiles } from './html-files.mjs';

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

/** The <picture> open around this index, as the text from its tag to the index, or null. */
function openPicture(html, index) {
	const before = html.slice(0, index);
	const start = before.lastIndexOf('<picture');
	return start > before.lastIndexOf('</picture>') ? before.slice(start) : null;
}

const preload = (src, srcset, sizes, media) =>
	`<link rel="preload" as="image" fetchpriority="high" href="${src}"` +
	(srcset && sizes ? ` imagesrcset="${srcset}" imagesizes="${sizes}"` : '') +
	(media ? ` media="${media}"` : '') +
	'>';

/** The preload tag for the page's largest picture, or null when it has none to preload. */
export function heroPreloadTag(html) {
	const body = html.indexOf('<body');
	if (body < 0) return null;
	for (const match of html.slice(body).matchAll(/<img\b[^>]*\sfetchpriority="high"[^>]*>/g)) {
		const tag = match[0];
		const src = attribute(tag, 'src');
		if (!src) continue;
		const srcset = attribute(tag, 'srcset');
		const sizes = attribute(tag, 'sizes');
		const picture = openPicture(html, body + match.index);
		if (!picture) return preload(src, srcset, sizes);
		// One art-directed <source> by width (home's desktop montage still over the phone
		// headshot) preloads each picture for its own screens; any other <picture> picks by
		// format, which a preload can't know, so it's skipped
		const sources = [...picture.matchAll(/<source\b[^>]*>/g)].map(([source]) => source);
		const media =
			sources.length === 1 && !attribute(sources[0], 'type') && attribute(sources[0], 'media');
		if (!media) continue;
		const sourceSrcset = attribute(sources[0], 'srcset');
		if (!sourceSrcset || /,|\s\d+[wx]$/.test(sourceSrcset.trim())) continue;
		return (
			preload(sourceSrcset.trim(), null, null, media) +
			preload(src, srcset, sizes, `not all and ${media}`)
		);
	}
	const video = html.slice(body).match(/<video\b[^>]*\sdata-phone-still\b[^>]*>/);
	const poster = video && attribute(video[0], 'poster');
	if (!poster) return null;
	// PosterHero's decorative picture (/about/, /talks/) is hidden on phones, whose
	// largest element is the title: preload it only for the screens that show it
	const header = html.slice(0, body + video.index);
	const openHeader = header.slice(header.lastIndexOf('<header'));
	const phoneHidden =
		!openHeader.includes('</header>') && /class="[^"]*\bmax-md:hidden\b/.test(openHeader);
	return preload(poster, null, null, phoneHidden ? '(min-width: 768px)' : undefined);
}

/** The page with its picture's preload right after the viewport meta, or unchanged. */
export function withHeroPreload(html) {
	if (/<link rel="preload" as="image"/.test(html)) return html;
	const tag = heroPreloadTag(html);
	if (!tag) return html;
	const anchor = html.match(/<meta name="viewport"[^>]*>/);
	if (!anchor)
		throw new Error(
			'hero-preload: page has a hero picture but no viewport meta to place its preload after',
		);
	const at = anchor.index + anchor[0].length;
	return html.slice(0, at) + tag + html.slice(at);
}

export default function heroPreload() {
	return {
		name: 'hero-preload',
		hooks: {
			'astro:build:done': ({ dir, logger }) => {
				let count = 0;
				for (const file of htmlFiles(fileURLToPath(dir))) {
					const html = readFileSync(file, 'utf8');
					const next = withHeroPreload(html);
					if (next !== html) {
						writeFileSync(file, next);
						count++;
					}
				}
				logger.info(`Preloaded the largest picture on ${count} pages`);
			},
		},
	};
}
