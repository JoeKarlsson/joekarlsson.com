import sharp from 'sharp';

// Same defaults as convert-images-to-webp.mjs
const QUALITY = 82;
const MAX_WIDTH = 1920;
// sharp's default limit (16383x16383) counts every frame, and a 483-frame
// 960x720 clip is 334M pixels; keep a ceiling against decompression bombs
const MAX_TOTAL_PIXELS = 1_000_000_000;

/**
 * A CData post image as a WebP pipeline, every frame kept: sharp reads only
 * frame 1 by default, which turned CData's clips and build-up diagrams into
 * blank stills (2026-12-15).
 */
export async function postImageToWebp(buf) {
	let img = sharp(buf, { animated: true, limitInputPixels: MAX_TOTAL_PIXELS });
	const { width, pages = 1 } = await img.metadata();
	if (width && width > MAX_WIDTH) img = img.resize({ width: MAX_WIDTH });
	return { image: img.webp({ quality: QUALITY }), frames: pages };
}
