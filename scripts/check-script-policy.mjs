// Loads the built site the way visitors get it, with its per-page script policy and Trusted
// Types (src/integrations/script-csp.mjs), and fails on anything the policy blocks or any
// script error. e2e can't catch these: it runs on the dev server, which has no policy.
//
//   node scripts/check-script-policy.mjs http://localhost:4321
import { chromium, firefox, webkit } from 'playwright';

const base = process.argv[2];
if (!base) throw new Error('usage: node scripts/check-script-policy.mjs <base-url>');

// One page per layout or script-heavy feature: lightbox, collages, code blocks, folds,
// search, the newsletter form, the 404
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

const problems = [];
/** Loads every page in one engine at one width, adding what the policy blocked to problems */
async function checkEngine(engine, viewport, options = {}) {
	const browser = await engine.launch();
	const context = await browser.newContext({ viewport, ...options });
	await context.addInitScript(() => {
		window.__violations = [];
		document.addEventListener('securitypolicyviolation', (event) =>
			window.__violations.push(`${event.violatedDirective} ${event.blockedURI} ${event.sample}`),
		);
	});
	for (const path of PAGES) {
		const where = `${engine.name()} ${viewport.width}px ${path}`;
		const page = await context.newPage();
		page.on('pageerror', (error) => problems.push(`${where}: script error: ${error.message}`));
		// A load timeout named neither the engine nor what was still loading (CI, 2026-12-12)
		const loading = new Set();
		page.on('request', (request) => loading.add(request.url()));
		page.on('requestfinished', (request) => loading.delete(request.url()));
		page.on('requestfailed', (request) => loading.delete(request.url()));
		try {
			await page.goto(base + path, { waitUntil: 'load' });
		} catch (error) {
			throw new Error(
				`${where}: ${error.message.split('\n')[0]}; still loading: ${[...loading].join(', ') || 'nothing'}`,
				{ cause: error },
			);
		}
		// Scroll through, so lazy scripts (collages, posters, doodles) run too
		await page.mouse.wheel(0, 6000);
		await page.waitForTimeout(800);
		const opener = page.locator('.lightbox-opener').first();
		if (await opener.count()) {
			await opener.focus();
			await page.keyboard.press('Enter');
			await page.waitForTimeout(400);
			await page.keyboard.press('Escape');
		}
		for (const violation of await page.evaluate(() => window.__violations))
			problems.push(`${where}: blocked by the script policy: ${violation}`);
		await page.close();
	}
	await context.close();
	await browser.close();
}

// Every engine: bundled modules run by hash through an import map's integrity, which each
// engine checks on its own (script-csp.mjs). All four at once: one after another took
// 106 seconds on the deploy's critical path, and CI's runner has a core for each.
await Promise.all([
	checkEngine(chromium, { width: 1440, height: 900 }),
	checkEngine(chromium, { width: 390, height: 844 }),
	checkEngine(firefox, { width: 1440, height: 900 }),
	// WebKit with reduced motion: with four engines sharing CI's 4 cores, the always-on boil and
	// warble filters held its main thread past DOMContentLoaded. On 1.66.0 that was 27 load
	// timeouts in 780 loads, and none in 780 with reduced motion (#117); Playwright's own triage
	// saw 1.65.2 hang the same way on a short CPU (microsoft/playwright#44733).
	// WebKit is here for the import map's integrity check, which motion doesn't touch, and
	// Chromium and Firefox still run every motion script
	checkEngine(webkit, { width: 390, height: 844 }, { reducedMotion: 'reduce' }),
]);

if (problems.length) {
	console.error(problems.join('\n'));
	process.exit(1);
}
console.log(
	`Script policy: ${PAGES.length} pages in Chromium at 2 widths, Firefox and WebKit, nothing blocked, no script errors`,
);
// Every browser is closed, yet on 2026-12-01 a CI run printed the line above and then never exited:
// a handle Playwright left open kept Node alive and held the deploy for 10 minutes
process.exit(0);
