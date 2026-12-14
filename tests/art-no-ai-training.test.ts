import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	allArtPictures,
	MARK,
	picturesToMark,
	referencePictures,
} from '../scripts/mark-art-no-ai-training.mjs';
import { ART_PIECES } from '../src/data/art';

// Joe's art is reserved from AI training (DECISIONS.md, 2026-12-14). The pre-commit hook stamps
// each new picture of his work with the IPTC PLUS no-AI-training field; these catch one it missed
// (committed with --no-verify, or added on a machine without exiftool).
describe('art reserved from AI training', () => {
	it("marks every picture of Joe's own work (fix: node scripts/mark-art-no-ai-training.mjs)", () => {
		expect(picturesToMark(allArtPictures())).toEqual([]);
	});

	it('covers every picture the art pages show', () => {
		const shown = ART_PIECES.flatMap((piece) => [
			piece.image.src,
			...(piece.making ?? []).map((figure) => figure.src),
			...(piece.shown ?? []).map((figure) => figure.src),
		]);
		const unmarked = shown.filter((src) => !readFileSync(`public${src}`).includes(MARK));
		expect(unmarked).toEqual([]);
	});

	it("leaves other people's work, the references, without Joe's name", () => {
		const named = [...referencePictures()].filter((file) =>
			readFileSync(file).includes('Joe Karlsson'),
		);
		expect(named).toEqual([]);
	});

	it('never marks a reference, and skips pictures already marked', () => {
		const [reference] = referencePictures();
		const [marked] = allArtPictures().filter((file) => readFileSync(file).includes(MARK));
		expect(picturesToMark([reference, marked])).toEqual([]);
	});
});
