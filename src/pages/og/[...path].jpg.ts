import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { SHARE_CARD } from '../../data/coverage';
import { ART_PIECES } from '../../data/art';
import { projects } from '../../data/projects';
import { DEFAULT_OG_IMAGE, ogJpegPath } from '../../utils/og-image';
import { gradePink } from '../../../scripts/update-reviews.mjs';
import { reviewShareImage } from '../../utils/review-share-image.mjs';

// Every image a page can pass to BaseHead as its share image. A page that passes an image
// missing here gets an og:image that 404s; tests/build-output.test.ts catches that.
export async function getStaticPaths() {
	const blog = await getCollection('blog');
	const newsletter = await getCollection('newsletter');
	const talks = await getCollection('talks');
	const reviews = await getCollection('reviews');
	// A review's share card is graded pink and black like its poster, whether it's the
	// backdrop or the first frame standing in for one; the frames inside the review stay
	// natural color (DECISIONS.md, 2026-11-15)
	const reviewCards = reviews.flatMap((entry) => reviewShareImage(entry.data, entry.body) ?? []);
	const reviewBackdrops = new Set(reviewCards);
	// Art is shared whole, letterboxed on black: most pieces are portrait, and a cover crop
	// would cut the piece apart
	const artImages = new Set(ART_PIECES.map((piece) => piece.image.src));
	const images = new Set<string>([
		DEFAULT_OG_IMAGE,
		'/images/uses/desk-2026.webp',
		SHARE_CARD,
		...projects.map((p) => p.image),
		...[...blog, ...talks, ...newsletter].flatMap((entry) => entry.data.heroImage ?? []),
		...reviewCards,
		...artImages,
	]);
	return [...images]
		.filter((image) => !/^https?:\/\//.test(image))
		.map((image) => ({
			params: {
				path: ogJpegPath(image)
					.replace(/^\/og\//, '')
					.replace(/\.jpg$/, ''),
			},
			props: {
				source: resolve('public', image.replace(/^\//, '')),
				pink: reviewBackdrops.has(image),
				whole: artImages.has(image),
				// Joe's art keeps its no-AI-training field (XMP) on its share card too
				keepXmp: image.startsWith('/images/art/'),
			},
		}));
}

export const GET: APIRoute = async ({ props }) => {
	// An animated card (a boiling diagram thumbnail) shares its last frame, where the
	// animation ends on its finished state; sharp reads the first unless told
	const { pages = 1 } = await sharp(props.source).metadata();
	const card = sharp(props.source, { page: pages - 1 })
		.resize(1200, 630, { fit: props.whole ? 'contain' : 'cover', background: '#000000' })
		.flatten({ background: '#000000' });
	const graded = props.pink ? gradePink(card) : card;
	const jpeg = await (props.keepXmp ? graded.keepXmp() : graded)
		.jpeg({ quality: 82, mozjpeg: true })
		.toBuffer();
	return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg' } });
};
