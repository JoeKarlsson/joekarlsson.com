import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The Sheep Detectives rewatch review (2026-11-28) shipped an 8-second line clip
// that browsers showed as 46 minutes long: ffmpeg had copied the film's chapter
// list from the .mkv into the MP4 as a text track as long as the whole film, and
// the movie header took its length from that track. A published MP4 holds only
// picture and sound, and lasts as long as they do.

type Box = { type: string; start: number; end: number };

function boxes(bytes: Buffer, start: number, end: number): Box[] {
	const found: Box[] = [];
	for (let at = start; at + 8 <= end;) {
		let size = bytes.readUInt32BE(at);
		const type = bytes.toString('latin1', at + 4, at + 8);
		let header = 8;
		if (size === 1) {
			size = Number(bytes.readBigUInt64BE(at + 8));
			header = 16;
		} else if (size === 0) size = end - at;
		if (size < header || at + size > end) throw new Error(`broken ${type} box at byte ${at}`);
		found.push({ type, start: at + header, end: at + size });
		at += size;
	}
	return found;
}

function child(bytes: Buffer, parent: Box, type: string): Box | undefined {
	return boxes(bytes, parent.start, parent.end).find((b) => b.type === type);
}

// mvhd and mdhd share a layout: version byte and flags, then times (64-bit in
// version 1), the timescale and the duration.
function seconds(bytes: Buffer, header: Box): number {
	const v1 = bytes[header.start] === 1;
	const timescale = bytes.readUInt32BE(header.start + (v1 ? 20 : 12));
	const duration = v1
		? Number(bytes.readBigUInt64BE(header.start + 24))
		: bytes.readUInt32BE(header.start + 16);
	return duration / timescale;
}

function videoProblems(file: string): string[] {
	const bytes = readFileSync(file);
	const moov = boxes(bytes, 0, bytes.length).find((b) => b.type === 'moov');
	const mvhd = moov && child(bytes, moov, 'mvhd');
	if (!moov || !mvhd) return ['no movie header'];
	const problems: string[] = [];
	let longestPlayable = 0;
	for (const trak of boxes(bytes, moov.start, moov.end).filter((b) => b.type === 'trak')) {
		const mdia = child(bytes, trak, 'mdia');
		const hdlr = mdia && child(bytes, mdia, 'hdlr');
		const mdhd = mdia && child(bytes, mdia, 'mdhd');
		if (!hdlr || !mdhd) return ['a track without a handler or media header'];
		const handler = bytes.toString('latin1', hdlr.start + 8, hdlr.start + 12);
		const length = seconds(bytes, mdhd);
		if (handler === 'vide' || handler === 'soun')
			longestPlayable = Math.max(longestPlayable, length);
		else
			problems.push(
				`an extra '${handler}' track of ${length.toFixed(1)} s (chapters or subtitles from the source)`,
			);
	}
	const total = seconds(bytes, mvhd);
	// 2 s of slack: a GIF turned MP4 can run a frame-timing rounding past its track
	if (total > longestPlayable + 2)
		problems.push(
			`plays as ${total.toFixed(1)} s but its picture and sound last ${longestPlayable.toFixed(1)} s`,
		);
	return problems;
}

function videos(dir: string): string[] {
	return readdirSync(dir).flatMap((name) => {
		const file = join(dir, name);
		if (statSync(file).isDirectory()) return videos(file);
		return /\.(mp4|m4v|mov)$/i.test(name) ? [file] : [];
	});
}

describe('published video length', () => {
	it('every public MP4 holds only picture and sound, and lasts as long as they do', () => {
		const bad = videos('public')
			.map((file) => [file, videoProblems(file)] as const)
			.filter(([, problems]) => problems.length > 0)
			.map(([file, problems]) => `${file}: ${problems.join('; ')}`);
		expect(
			bad,
			'Cut clips with -map 0:v:0 -map 0:a:0? -map_chapters -1 -map_metadata -1 -dn -sn; remux a bad one with those flags and -c copy, under a new filename',
		).toEqual([]);
	});
});
