import {
	closeSync,
	mkdirSync,
	openSync,
	readFileSync,
	readSync,
	readdirSync,
	renameSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Security audit run-1: a newsletter photo shipped with the phone model and the
// time it was taken. Published images carry no camera, GPS or serial metadata.
// EXIF stores these as TIFF tags: Make 0x010F, Model 0x0110, GPS IFD 0x8825,
// BodySerialNumber 0xA431. Looked up in the image's Exif block, either byte order.
const PRIVATE_TAGS = [0x010f, 0x0110, 0x8825, 0xa431];

// Exif sits near the start of a file, so only its first megabyte (plus one block) is read
const HEAD_BYTES = (1 << 20) + 6 + 65536;
// One buffer for every file: a fresh zero-filled megabyte per image (3,700+ of them) slowed the run more than the reads
const headBuffer = Buffer.allocUnsafe(HEAD_BYTES);

function head(file: string): Buffer {
	const fd = openSync(file, 'r');
	try {
		return headBuffer.subarray(0, readSync(fd, headBuffer, 0, HEAD_BYTES, 0));
	} finally {
		closeSync(fd);
	}
}

function exifBlock(bytes: Buffer): Buffer | null {
	const at = bytes.indexOf('Exif\0\0', 0, 'latin1');
	if (at < 0 || at > 1 << 20) return null;
	return bytes.subarray(at + 6, at + 6 + 65536);
}

function privateTags(file: string): number[] {
	const tiff = exifBlock(head(file));
	if (!tiff || tiff.length < 8) return [];
	const little = tiff.toString('latin1', 0, 2) === 'II';
	const u16 = (o: number) => (little ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
	const u32 = (o: number) => (little ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o));
	const ifd = u32(4);
	if (ifd + 2 > tiff.length) return [];
	const found: number[] = [];
	for (let i = 0, n = u16(ifd); i < n && ifd + 2 + i * 12 + 2 <= tiff.length; i++) {
		const tag = u16(ifd + 2 + i * 12);
		if (PRIVATE_TAGS.includes(tag)) found.push(tag);
	}
	return found;
}

function images(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const file = join(dir, name);
		if (statSync(file).isDirectory()) return images(file);
		return /\.(jpe?g|webp|png|avif|tiff?)$/i.test(name) ? [file] : [];
	});
}

// Files already found clean, by size and modification time: reading all 3,900 images took
// about a second, the slowest test in the pre-push run, and with 9 checks, vitest's workers
// and a deploy sharing the CPU it ran past its 30s limit and failed a push. A changed or new
// file is read again; CI starts with no cache and reads every image.
const CLEAN_CACHE = 'node_modules/.cache/image-metadata/clean.json';

function readCleanCache(): Record<string, string> {
	try {
		return JSON.parse(readFileSync(CLEAN_CACHE, 'utf8'));
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {};
		throw error;
	}
}

describe('published image metadata', () => {
	it('no public image names the camera, its location or serial', () => {
		const clean = readCleanCache();
		const nextClean: Record<string, string> = {};
		const leaks: string[] = [];
		for (const file of images('public')) {
			const { size, mtimeMs } = statSync(file);
			const key = `${size}:${mtimeMs}`;
			const tags = clean[file] === key ? [] : privateTags(file);
			if (tags.length > 0)
				leaks.push(`${file}: ${tags.map((t) => `0x${t.toString(16)}`).join(', ')}`);
			else nextClean[file] = key;
		}
		// Written whole, then renamed into place: two runs in one checkout must never read
		// each other's half-written file
		mkdirSync(dirname(CLEAN_CACHE), { recursive: true });
		const partial = `${CLEAN_CACHE}.${process.pid}`;
		writeFileSync(partial, JSON.stringify(nextClean));
		renameSync(partial, CLEAN_CACHE);
		expect(leaks).toEqual([]);
	});
});
