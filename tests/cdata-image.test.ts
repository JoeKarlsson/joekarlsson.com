import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { postImageToWebp } from '../scripts/cdata-image.mjs';

describe('postImageToWebp', () => {
	it('keeps every frame of an animated image', async () => {
		const frame = (r: number) =>
			sharp({ create: { width: 8, height: 8, channels: 3, background: { r, g: 0, b: 0 } } })
				.png()
				.toBuffer();
		const animated = await sharp([await frame(0), await frame(255), await frame(128)], {
			join: { animated: true },
		})
			.webp({ delay: 100 })
			.toBuffer();

		const { image, frames } = await postImageToWebp(animated);
		const out = await sharp(await image.toBuffer(), { animated: true }).metadata();
		expect(frames).toBe(3);
		expect(out.pages).toBe(3);
	});
});
