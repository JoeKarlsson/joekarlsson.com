// Gives every built <img> that declares its slot (a `sizes` attribute) and points
// at a WebP in public/images a srcset of smaller copies, so a phone showing a card
// as a 112px thumbnail stops downloading the 1200px original. Files in public/
// skip Astro's image pipeline, hence this pass over the built HTML.
//
// Copies are made once into node_modules/.cache/responsive-images and reused
// until the original changes. A component opts in by setting `sizes`; post-body
// images get theirs from src/plugins/rehype-image-dimensions.mjs.
//
// An animated thumbnail (a boiling diagram card, thumb-<hash>.webp) also gets a still of
// its last frame, named in data-still, for src/scripts/still-images.ts to show while
// motion is paused or reduced: an animated image can't be paused the way a video can.
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	renameSync,
	writeFileSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { mapWithConcurrency } from './map-with-concurrency.mjs';

// 100 for the stats page's poster wall tiles (22px wide); 1200 for full-width photos on
// a phone: 390px at 2.6x needs about 1000px
export const VARIANT_WIDTHS = [100, 400, 800, 1200];

/** `/images/a/b.webp` at 400px -> `/images/a/b.400w.webp` */
export function variantPath(src, width) {
	return src.replace(/\.webp$/, `.${width}w.webp`);
}

/**
 * Adds srcset to each opted-in <img> in the HTML. `widthOf(src)` returns the
 * original's pixel width, or undefined to leave that image alone.
 */
export function addSrcsets(html, widthOf) {
	return html.replace(/<img\b[^>]*>/g, (tag) => {
		if (!/\ssizes="/.test(tag) || /\ssrcset="/.test(tag)) return tag;
		const src = tag.match(/\ssrc="(\/(?:images|papers)\/[^"]+\.webp)"/)?.[1];
		if (!src) return tag;
		const width = widthOf(src);
		if (!width) return tag;
		const smaller = VARIANT_WIDTHS.filter((w) => w < width);
		if (!smaller.length) return tag;
		const srcset = [...smaller.map((w) => `${variantPath(src, w)} ${w}w`), `${src} ${width}w`].join(
			', ',
		);
		return tag.replace(/\ssrc="/, ` srcset="${srcset}" src="`);
	});
}

/** `/images/a/thumb-1234abcd.webp` -> `/images/a/thumb-1234abcd.still.webp` */
export function stillPath(src) {
	return src.replace(/\.webp$/, '.still.webp');
}

/** A thumbnail's srcset with every copy swapped for the same-width copy of its still */
export function stillSrcset(srcset) {
	return srcset.replace(/(thumb-[0-9a-f]{8})(\.\d+w)?\.webp/g, '$1.still$2.webp');
}

const ANIMATED_CANDIDATE = /^\/images\/.+\/thumb-[0-9a-f]{8}\.webp$/;

/** Every <img> whose src `stillOf(src)` answers gets data-still with that answer */
export function addStills(html, stillOf) {
	return html.replace(/<img\b[^>]*>/g, (tag) => {
		if (/\sdata-still="/.test(tag)) return tag;
		const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
		const still = src && stillOf(src);
		if (!still) return tag;
		// A post's masthead (src/layouts/BlogPost.astro) is the quiet one: an animated
		// thumbnail there ships as its still and never as the animation, at the still's
		// widths so a phone doesn't load the 1200px copy
		if (/\sdata-still-only[\s>=]/.test(tag)) {
			return tag
				.replace(/\ssrcset="([^"]*)"/, (_, srcset) => ` srcset="${stillSrcset(srcset)}"`)
				.replace(/\ssrc="[^"]+"/, ` src="${still}"`);
		}
		// The still comes in the same widths, so a phone's 112px card doesn't swap a 10 KB
		// animation for the 1200px still
		const srcset = tag.match(/\ssrcset="([^"]+)"/)?.[1];
		const stillSet = srcset ? ` data-still-srcset="${stillSrcset(srcset)}"` : '';
		return tag.replace(/^<img\b/, `<img data-still="${still}"${stillSet}`);
	});
}

function htmlFiles(dir) {
	return readdirSync(dir, { recursive: true })
		.filter((file) => file.endsWith('.html'))
		.map((file) => join(dir, file));
}

/**
 * Whether `cached` was made from the source's current bytes. Its sidecar `<cached>.src`
 * holds the SHA-1 of the source it came from. Not file times: a CI checkout gives every
 * file a new one, so a cache restored there would always look stale.
 */
export function cacheIsFresh(cached, sourceHash) {
	return (
		existsSync(cached) &&
		existsSync(`${cached}.src`) &&
		readFileSync(`${cached}.src`, 'utf8') === sourceHash
	);
}

/**
 * Makes a cache entry: `write(path)` writes the copy, then the sidecar records its source.
 * Each is written under a scratch name and renamed into place, because two builds (two
 * deploys, or a deploy beside a session's build) share this cache, and a reader must never
 * copy a half-written file whose sidecar already says it's fresh.
 */
export async function writeCacheEntry(cached, sourceHash, write) {
	mkdirSync(dirname(cached), { recursive: true });
	const scratch = `${cached}.${process.pid}.tmp.webp`;
	await write(scratch);
	renameSync(scratch, cached);
	writeFileSync(`${cached}.${process.pid}.tmp`, sourceHash);
	renameSync(`${cached}.${process.pid}.tmp`, `${cached}.src`);
}

export function hashFile(file) {
	return createHash('sha1').update(readFileSync(file)).digest('hex');
}

export default function responsiveImages() {
	return {
		name: 'responsive-images',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const distDir = fileURLToPath(dir);
				const cacheDir = fileURLToPath(
					new URL('../../node_modules/.cache/responsive-images/', import.meta.url),
				);
				// Freshness goes by the public/ file's bytes (cacheIsFresh)
				const publicDir = fileURLToPath(new URL('../../public/', import.meta.url));
				const hashes = new Map();
				const sourceHash = (src) => {
					if (!hashes.has(src)) hashes.set(src, hashFile(join(publicDir, src)));
					return hashes.get(src);
				};
				const widths = new Map();
				const widthOf = (src) => widths.get(src);

				// First pass: find every opted-in image, and read its width
				const pages = htmlFiles(distDir).map((file) => ({
					file,
					html: readFileSync(file, 'utf8'),
				}));
				const wanted = new Set();
				for (const { html } of pages) {
					addSrcsets(html, (src) => {
						wanted.add(src);
						return undefined;
					});
				}
				// A core each: one image after another took most of this pass
				const atOnce = availableParallelism();
				await mapWithConcurrency(wanted, atOnce, async (src) => {
					const original = join(distDir, src);
					if (!existsSync(original)) throw new Error(`responsive-images: ${src} is not in dist`);
					const { width } = await sharp(original).metadata();
					widths.set(src, width);
					for (const w of VARIANT_WIDTHS.filter((w) => w < width)) {
						const cached = join(cacheDir, variantPath(src, w));
						if (!cacheIsFresh(cached, sourceHash(src))) {
							// animated: an animated WebP (a boiling diagram thumbnail) keeps every frame;
							// without it sharp reads only the first and the card freezes
							// Joe's art carries its no-AI-training field (XMP) into every copy; other
							// pictures drop their metadata, as sharp does by default
							await writeCacheEntry(cached, sourceHash(src), (file) => {
								const resized = sharp(original, { animated: true }).resize({ width: w });
								return (src.startsWith('/images/art/') ? resized.keepXmp() : resized)
									.webp({ quality: 80 })
									.toFile(file);
							});
						}
						copyFileSync(cached, join(distDir, variantPath(src, w)));
					}
				});

				// Stills: the last frame of every animated thumbnail, where an animation ends on
				// its finished state (the solved Sudoku, every script saved)
				const stills = new Map();
				const candidates = new Set();
				for (const { html } of pages) {
					addStills(html, (src) => {
						if (ANIMATED_CANDIDATE.test(src)) candidates.add(src);
						return undefined;
					});
				}
				await mapWithConcurrency(candidates, atOnce, async (src) => {
					const original = join(distDir, src);
					if (!existsSync(original)) throw new Error(`responsive-images: ${src} is not in dist`);
					const { pages: frames = 1 } = await sharp(original).metadata();
					if (frames < 2) return;
					const cached = join(cacheDir, stillPath(src));
					if (!cacheIsFresh(cached, sourceHash(src))) {
						await writeCacheEntry(cached, sourceHash(src), (file) =>
							sharp(original, { page: frames - 1 })
								.webp({ quality: 80 })
								.toFile(file),
						);
					}
					copyFileSync(cached, join(distDir, stillPath(src)));
					// The still's own smaller copies, for data-still-srcset (addStills)
					for (const w of VARIANT_WIDTHS.filter((w) => w < (widths.get(src) ?? 0))) {
						const variant = join(cacheDir, variantPath(stillPath(src), w));
						if (!cacheIsFresh(variant, sourceHash(src))) {
							await writeCacheEntry(variant, sourceHash(src), (file) =>
								sharp(cached).resize({ width: w }).webp({ quality: 80 }).toFile(file),
							);
						}
						copyFileSync(variant, join(distDir, variantPath(stillPath(src), w)));
					}
					stills.set(src, stillPath(src));
				});

				for (const { file, html } of pages) {
					const updated = addStills(addSrcsets(html, widthOf), (src) => stills.get(src));
					if (updated !== html) writeFileSync(file, updated);
				}
				logger.info(`srcset added for ${widths.size} images, stills for ${stills.size} animations`);
			},
		},
	};
}
