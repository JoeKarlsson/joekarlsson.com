import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INDEXNOW_KEY, indexNowUrls } from '../scripts/indexnow.mjs';

const SITE = 'https://www.joekarlsson.com';
const sitemap = [`${SITE}/`, `${SITE}/blog/a/`, `${SITE}/blog/b/`];

describe('indexnow', () => {
	it('sends changed sitemap pages and removed pages, not assets or unchanged pages', () => {
		const old = {
			'index.html': '1',
			'blog/a/index.html': '1',
			'blog/b/index.html': '1',
			'blog/gone/index.html': '1',
			'_astro/x.css': '1',
		};
		const next = {
			'index.html': '1',
			'blog/a/index.html': 'changed',
			'blog/b/index.html': '1',
			'_astro/x.css': 'changed',
		};
		expect(indexNowUrls(old, next, sitemap)).toEqual([`${SITE}/blog/a/`, `${SITE}/blog/gone/`]);
	});

	it('sends the whole sitemap when there is no live manifest to compare with', () => {
		expect(indexNowUrls(null, {}, sitemap)).toEqual(sitemap);
	});

	it('serves the key file IndexNow checks', () => {
		const file = `public/${INDEXNOW_KEY}.txt`;
		expect(existsSync(file) && readFileSync(file, 'utf8')).toBe(INDEXNOW_KEY);
	});
});
