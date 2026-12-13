// [DEBUG-wk7] repro harness: runs check-script-policy's loop N times, counts WebKit load hangs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, firefox, webkit } = require('playwright');
const [base, rounds = '5', mode = 'all'] = process.argv.slice(2);
const PAGES = [
	'/',
	'/blog/',
	'/about/',
	'/talks/',
	'/work/',
	'/work/connect-ai-doom/',
	'/uses/',
	'/reviews/stats/',
	'/newsletter/',
	'/blog/sentence-length-semicolons-punctuation/',
	'/blog/recording-setup-tour/',
	'/blog/why-clickhouse-should-be-your-next-database/',
	'/404.html',
];
const pages = process.env.PAGES ? process.env.PAGES.split(',') : PAGES;
let hangs = 0,
	loads = 0;
async function run(engine, viewport, tag) {
	const browser = await engine.launch();
	const context = await browser.newContext({ viewport });
	for (const path of pages) {
		const page = await context.newPage();
		const t0 = Date.now();
		const ev = [];
		const log = (s) => ev.push(`${Date.now() - t0}ms ${s}`);
		page.on('request', (r) => log(`req ${r.resourceType()} ${r.url().replace(base, '')}`));
		page.on('requestfinished', (r) => log(`fin ${r.url().replace(base, '')}`));
		page.on('requestfailed', (r) =>
			log(`fail ${r.url().replace(base, '')} ${r.failure()?.errorText}`),
		);
		page.on('framenavigated', (f) => f === page.mainFrame() && log('framenavigated'));
		page.on('domcontentloaded', () => log('DOMContentLoaded'));
		try {
			await page.goto(base + path, { waitUntil: 'load', timeout: Number(process.env.T || 15000) });
			loads++;
			await page.mouse.wheel(0, 6000);
			await page.waitForTimeout(800);
		} catch (e) {
			hangs++;
			const state = await page
				.evaluate(() => ({
					rs: document.readyState,
					nav: JSON.stringify(
						performance.getEntriesByType('navigation')[0]?.toJSON?.() ?? {},
					).slice(0, 600),
					res: performance.getEntriesByType('resource').length,
					media: [...document.querySelectorAll('video,audio')].map(
						(m) =>
							`${m.currentSrc.split('/').pop()} ns=${m.networkState} rs=${m.readyState} pre=${m.preload} auto=${m.autoplay}`,
					),
				}))
				.catch((x) => 'eval failed ' + x.message);
			console.log(
				`HANG ${tag} ${path} ${e.message.split('\n')[0]}\n  state: ${JSON.stringify(state)}\n  ` +
					ev.join('\n  '),
			);
		}
		await page.close();
	}
	await context.close();
	await browser.close();
}
for (let i = 0; i < Number(rounds); i++) {
	const jobs =
		mode === 'wk'
			? Array.from({ length: Number(process.env.B || 6) }, (_, b) =>
					run(webkit, { width: 390, height: 844 }, 'wk' + b),
				)
			: [run(webkit, { width: 390, height: 844 }, 'webkit390')];
	if (mode === 'all')
		jobs.push(
			run(chromium, { width: 1440, height: 900 }, 'chr1440'),
			run(chromium, { width: 390, height: 844 }, 'chr390'),
			run(firefox, { width: 1440, height: 900 }, 'ff'),
		);
	await Promise.all(jobs);
	console.log(`round ${i + 1}: loads=${loads} hangs=${hangs}`);
}
process.exit(0);
