#!/usr/bin/env node
// Tells IndexNow (Bing, Yandex, Seznam, Naver, Yep) which pages a deploy changed, so
// they recrawl them now instead of on their next pass. Google doesn't take part.
//
// The changed pages come from the deploy's purge list (scripts/purge-urls.mjs), cut
// down to the URLs in the sitemap, so images, CSS and redirect stubs aren't sent.
// A purge list of EVERYTHING (first deploy, or a huge change) sends the whole sitemap.
// The key is public by design: IndexNow checks it against public/<key>.txt.
//
// Usage (from deploy.sh, after the new build is live):
//   node scripts/indexnow.mjs <purge list> <dist>
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PURGE_EVERYTHING } from './purge-urls.mjs';

const HOST = 'www.joekarlsson.com';
export const INDEXNOW_KEY = '614c2237ae7972c2dfce71c11162b2c0';

/** Every <loc> in the built sitemaps (sitemap-0.xml, ...; the index only lists those) */
export function sitemapUrls(dist) {
	return readdirSync(dist)
		.filter((name) => /^sitemap-\d+\.xml$/.test(name))
		.flatMap((name) => [...readFileSync(join(dist, name), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)])
		.map((match) => match[1]);
}

/** The sitemap pages on the purge list, or every sitemap page for EVERYTHING */
export function indexNowUrls(purgeList, sitemap) {
	if (purgeList.includes(PURGE_EVERYTHING)) return sitemap;
	const changed = new Set(purgeList);
	return sitemap.filter((url) => changed.has(url));
}

async function submit(urls) {
	const body = JSON.stringify({
		host: HOST,
		key: INDEXNOW_KEY,
		keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
		urlList: urls,
	});
	// The first request for a new key answers 403 while IndexNow fetches the key file
	for (let attempt = 1; ; attempt++) {
		const response = await fetch('https://api.indexnow.org/indexnow', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json; charset=utf-8' },
			body,
		});
		if (response.ok) return;
		const detail = `HTTP ${response.status} ${await response.text()}`;
		if (attempt === 3) throw new Error(`IndexNow refused ${urls.length} URL(s): ${detail}`);
		console.log(`  IndexNow: ${detail}, trying again in 10 seconds`);
		await new Promise((resolve) => setTimeout(resolve, 10_000));
	}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [listFile, dist] = process.argv.slice(2);
	const purgeList = readFileSync(listFile, 'utf8').split('\n').filter(Boolean);
	const urls = indexNowUrls(purgeList, sitemapUrls(dist));
	if (urls.length === 0) {
		console.log('IndexNow: no pages changed');
	} else {
		await submit(urls);
		console.log(`IndexNow: sent ${urls.length} changed page(s)`);
	}
}
