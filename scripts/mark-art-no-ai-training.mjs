#!/usr/bin/env node
/**
 * Stamps pictures of Joe's art with the IPTC PLUS "Data Mining: prohibited for AI/ML training"
 * field (XMP), so a copy taken off the site still carries the reservation (DECISIONS.md,
 * 2026-12-14). The pre-commit hook runs it with --staged on images entering a commit under
 * public/images/art/; tests/art-no-ai-training.test.ts fails on any picture it missed.
 *
 * References (an ArtPiece's `references`: other people's work, like the Fargo poster) are
 * skipped, since they must carry nothing in Joe's name.
 *
 * Usage:
 *   node scripts/mark-art-no-ai-training.mjs --staged    # staged art pictures, restaged
 *   node scripts/mark-art-no-ai-training.mjs <file>...   # these pictures
 *   node scripts/mark-art-no-ai-training.mjs             # every art picture
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ART_PIECES } from '../src/data/art.ts';

export const ART_DIR = 'public/images/art';
export const MARK = 'DMI-PROHIBITED-AIMLTRAINING';
const EXIFTOOL_ARGS = [
	'-q',
	'-overwrite_original',
	'-XMP-plus:DataMining=Prohibited for AI/ML training',
	'-XMP-dc:Rights=© Joe Karlsson. Not licensed for AI or machine learning training.',
	'-XMP-dc:Creator=Joe Karlsson',
];

/** The art pictures that show other people's work, as paths under public/ */
export function referencePictures(pieces = ART_PIECES) {
	return new Set(
		pieces.flatMap((piece) => (piece.references ?? []).map((f) => join('public', f.src))),
	);
}

/** Every WebP under public/images/art/ */
export function allArtPictures(dir = ART_DIR) {
	return readdirSync(dir, { recursive: true })
		.map((file) => join(dir, String(file)))
		.filter((file) => file.endsWith('.webp'));
}

/** Of `files`, the pictures of Joe's own art that don't carry the field yet */
export function picturesToMark(files, references = referencePictures()) {
	return files.filter(
		(file) =>
			file.startsWith(`${ART_DIR}/`) &&
			file.endsWith('.webp') &&
			!references.has(file) &&
			!readFileSync(file).includes(MARK),
	);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2);
	const staged = args[0] === '--staged';
	const files = staged
		? execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACM', '--', ART_DIR], {
				encoding: 'utf8',
			})
				.split('\n')
				.filter(Boolean)
		: args.length > 0
			? args
			: allArtPictures();
	const toMark = picturesToMark(files);
	if (toMark.length > 0) {
		try {
			execFileSync('exiftool', [...EXIFTOOL_ARGS, ...toMark], { stdio: 'inherit' });
		} catch (error) {
			if (error.code === 'ENOENT') {
				console.error('mark-art-no-ai-training: exiftool is missing (brew install exiftool)');
				process.exit(1);
			}
			throw error;
		}
		if (staged) execFileSync('git', ['add', '--', ...toMark]);
		for (const file of toMark) console.log(`Marked no AI training: ${file}`);
	}
}
