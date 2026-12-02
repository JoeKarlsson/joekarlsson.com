import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INDEXNOW_KEY, indexNowUrls } from '../scripts/indexnow.mjs';
import { PURGE_EVERYTHING } from '../scripts/purge-urls.mjs';

const SITE = 'https://www.joekarlsson.com';
const sitemap = [`${SITE}/`, `${SITE}/blog/a/`, `${SITE}/blog/b/`];

describe('indexnow', () => {
	it('sends only the changed pages that are in the sitemap', () => {
		const purgeList = [`${SITE}/blog/a/`, `${SITE}/blog/a/index.html`, `${SITE}/_astro/x.css`];
		expect(indexNowUrls(purgeList, sitemap)).toEqual([`${SITE}/blog/a/`]);
	});

	it('sends the whole sitemap when the deploy purges everything', () => {
		expect(indexNowUrls([PURGE_EVERYTHING], sitemap)).toEqual(sitemap);
	});

	it('serves the key file IndexNow checks', () => {
		const file = `public/${INDEXNOW_KEY}.txt`;
		expect(existsSync(file) && readFileSync(file, 'utf8')).toBe(INDEXNOW_KEY);
	});
});
