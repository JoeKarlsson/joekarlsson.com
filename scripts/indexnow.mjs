#!/usr/bin/env node
// Tells IndexNow (Bing, Yandex, Seznam, Naver, Yep) which pages a deploy added, changed
// or removed, so they recrawl them now instead of on their next pass. Google doesn't
// take part.
//
// It compares the deploy manifests (scripts/purge-urls.mjs): the live site's from
// before the deploy against the one just built. Changed pages count only if they're in
// the sitemap, so images, CSS and noindex pages aren't sent. Removed pages are sent
// too, so the engines see their 404 or redirect and drop them sooner. With no live
// manifest to compare against, it sends the whole sitemap.
// The key is public by design: IndexNow checks it against public/<key>.txt.
//
// Usage (from deploy.sh, after the new build is live):
//   node scripts/indexnow.mjs <dist> <live manifest from before the deploy>
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MANIFEST_NAME, changedPaths, urlsForPath } from './purge-urls.mjs';

const HOST = 'www.joekarlsson.com';
const SITE = `https://${HOST}`;
export const INDEXNOW_KEY = '614c2237ae7972c2dfce71c11162b2c0';

/** Every <loc> in the built sitemaps (sitemap-0.xml, ...; the index only lists those) */
export function sitemapUrls(dist) {
	return readdirSync(dist)
		.filter((name) => /^sitemap-\d+\.xml$/.test(name))
		.flatMap((name) => [...readFileSync(join(dist, name), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)])
		.map((match) => match[1]);
}

/** The pages to send: sitemap pages that changed, plus pages that are gone */
export function indexNowUrls(oldManifest, newManifest, sitemap) {
	if (!oldManifest) return sitemap;
	const changed = changedPaths(oldManifest, newManifest);
	// A page's first URL is its address (/blog/x/ for blog/x/index.html)
	const changedUrls = new Set(changed.map((path) => urlsForPath(SITE, path)[0]));
	const removed = changed
		.filter((path) => path.endsWith('.html') && !(path in newManifest))
		.map((path) => urlsForPath(SITE, path)[0]);
	return [...sitemap.filter((url) => changedUrls.has(url)), ...removed];
}

async function submit(urls) {
	const body = JSON.stringify({
		host: HOST,
		key: INDEXNOW_KEY,
		keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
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
	const [dist, liveManifest] = process.argv.slice(2);
	const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
	// deploy.sh deletes the live manifest when it couldn't fetch one
	const oldManifest = existsSync(liveManifest) ? readJson(liveManifest) : null;
	const urls = indexNowUrls(oldManifest, readJson(join(dist, MANIFEST_NAME)), sitemapUrls(dist));
	if (urls.length === 0) {
		console.log('IndexNow: no pages changed');
	} else {
		await submit(urls);
		console.log(`IndexNow: sent ${urls.length} added, changed or removed page(s)`);
	}
}
