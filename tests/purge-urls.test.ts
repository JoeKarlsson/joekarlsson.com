import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
	changedPaths,
	hashFiles,
	MANIFEST_NAME,
	MAX_URLS,
	PURGE_EVERYTHING,
	purgeEntries,
	purgeList,
	urlsForPath,
} from '../scripts/purge-urls.mjs';

const SITE = 'https://www.joekarlsson.com';

describe('purge-urls', () => {
	it('purges every URL for desktop, phones and tablets', () => {
		const url = `${SITE}/blog/x/`;
		expect(purgeEntries([url])).toEqual([
			url,
			{ url, headers: { 'CF-Device-Type': 'mobile' } },
			{ url, headers: { 'CF-Device-Type': 'tablet' } },
		]);
	});

	it('lists added, changed and removed files, not unchanged ones', () => {
		const old = { 'a.webp': '1', 'b.webp': '2', 'gone.mp4': '3' };
		const next = { 'a.webp': '1', 'b.webp': 'changed', 'new.webp': '4' };
		expect(changedPaths(old, next)).toEqual(['b.webp', 'gone.mp4', 'new.webp']);
	});

	it('purges a page under its directory URL and its index.html', () => {
		expect(urlsForPath(SITE, 'index.html')).toEqual([`${SITE}/`, `${SITE}/index.html`]);
		expect(urlsForPath(SITE, 'work/pixelpane/index.html')).toEqual([
			`${SITE}/work/pixelpane/`,
			`${SITE}/work/pixelpane/index.html`,
		]);
		expect(urlsForPath(SITE, 'images/a.webp')).toEqual([`${SITE}/images/a.webp`]);
	});

	it('purges everything with no previous manifest or too many changes', () => {
		expect(purgeList(SITE, null, { 'a.webp': '1' })).toEqual([PURGE_EVERYTHING]);
		const many = Object.fromEntries(
			Array.from({ length: MAX_URLS + 1 }, (_, i) => [`f${i}.webp`, '1']),
		);
		expect(purgeList(SITE, {}, many)).toEqual([PURGE_EVERYTHING]);
	});

	it('purges nothing when nothing changed', () => {
		expect(purgeList(SITE, { 'a.webp': '1' }, { 'a.webp': '1' })).toEqual([]);
	});
});

describe('hashFiles', () => {
	it('hashes every built file, dot folders too, in path order, leaving out the manifest', async () => {
		const dist = mkdtempSync(join(tmpdir(), 'purge-urls-'));
		try {
			mkdirSync(join(dist, 'blog', 'post'), { recursive: true });
			mkdirSync(join(dist, '.well-known'));
			writeFileSync(join(dist, 'index.html'), 'home');
			writeFileSync(join(dist, 'blog', 'post', 'index.html'), 'post');
			writeFileSync(join(dist, '.well-known', 'security.txt'), 'contact');
			writeFileSync(join(dist, MANIFEST_NAME), '{}');
			const sha = (text: string) => createHash('sha256').update(text).digest('hex');
			const manifest = await hashFiles(dist);
			expect(Object.keys(manifest)).toEqual([
				'.well-known/security.txt',
				'blog/post/index.html',
				'index.html',
			]);
			expect(manifest['blog/post/index.html']).toBe(sha('post'));
		} finally {
			rmSync(dist, { recursive: true, force: true });
		}
	});
});
