import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ART_PIECES } from '../src/data/art';

// Joe's art is reserved from AI training (DECISIONS.md, 2026-12-14). Every picture of his own work
// carries the IPTC PLUS "Data Mining: prohibited for AI/ML training" field; the references (other
// people's work) carry nothing in his name.
const MARK = 'DMI-PROHIBITED-AIMLTRAINING';
const MARK_COMMAND =
	'exiftool -overwrite_original -XMP-plus:DataMining="Prohibited for AI/ML training" -XMP-dc:Rights="© Joe Karlsson. Not licensed for AI or machine learning training." -XMP-dc:Creator="Joe Karlsson" <file>';
const file = (src: string) => readFileSync(join('public', src));

describe('art reserved from AI training', () => {
	const own = ART_PIECES.flatMap((piece) => [
		piece.image.src,
		...(piece.making ?? []).map((figure) => figure.src),
		...(piece.shown ?? []).map((figure) => figure.src),
	]);
	const references = ART_PIECES.flatMap((piece) =>
		(piece.references ?? []).map((figure) => figure.src),
	);

	it(`marks every picture of Joe's own work (run: ${MARK_COMMAND})`, () => {
		expect(own.filter((src) => !file(src).includes(MARK))).toEqual([]);
	});

	it("leaves other people's work, the references, without Joe's name", () => {
		expect(references.filter((src) => file(src).includes('Joe Karlsson'))).toEqual([]);
	});
});
