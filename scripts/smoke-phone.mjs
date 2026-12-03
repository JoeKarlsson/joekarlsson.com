#!/usr/bin/env node
// After a deploy, loads the heaviest pages in WebKit (Safari's engine) as an iPhone,
// scrolls each one top to bottom, and fails on a crash, a reload loop or a script
// error. Run by deploy.sh against production.
//
// It can't reproduce iPhone Safari's memory limit, so tests/build-output.test.ts keeps
// the phone budget and diagram filter area in check before anything ships. This catches
// what those can't: a page that crashes the engine outright, keeps reloading, throws,
// or loads a desktop-only game on a phone turned sideways.
//
// Usage: node scripts/smoke-phone.mjs https://www.joekarlsson.com
import { devices, webkit } from 'playwright';
import { mapWithConcurrency } from '../src/integrations/map-with-concurrency.mjs';

const site = process.argv[2];
if (!site) {
	console.error('Usage: node scripts/smoke-phone.mjs <site url>');
	process.exit(2);
}

const IPHONE = devices['iPhone 15 Pro Max'];
const SIDEWAYS = { ...IPHONE, viewport: { width: 932, height: 430 } };
const PAGES = [
	['/', IPHONE],
	['/blog/', IPHONE],
	['/work/', IPHONE],
	// The heaviest diagram posts, which crashed iPhone Safari on 2026-11-07
	['/blog/homelab-two-years-later/', IPHONE],
	['/blog/why-i-use-doom-to-visualize-mcp-data/', IPHONE],
	['/blog/ai-gateway-data-access-layer/', IPHONE],
	// The most clip bytes a phone pulls in one scroll (17 MB, performance review 2026-11-22)
	['/talks/an-introduction-to-iot-internet-of-toilets/', IPHONE],
	// A desktop-only game, upright and sideways: neither may load it
	['/work/connect-ai-doom/', IPHONE],
	['/work/connect-ai-doom/', SIDEWAYS],
];

const RATE_LIMITED = 429;
const RATE_LIMITED_LABEL = 'HTTP 429 (rate limited) on';

const browser = await webkit.launch();

/** Loads one page as a phone, scrolls it through, and returns what went wrong */
async function checkPage(path, device) {
	const context = await browser.newContext(device);
	const page = await context.newPage();
	const problems = [];
	let loads = 0;
	page.on('crash', () => problems.push('the page crashed'));
	page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
	page.on('load', () => loads++);
	page.on('response', (response) => {
		if (response.status() === RATE_LIMITED) {
			problems.push(`${RATE_LIMITED_LABEL} ${new URL(response.url()).pathname}`);
		}
	});
	try {
		await page.goto(site + path, { waitUntil: 'load', timeout: 45_000 });
		const height = await page.evaluate(() => document.body.scrollHeight);
		for (let y = 0; y < height; y += 600) {
			await page.evaluate((top) => window.scrollTo(0, top), y);
			await page.waitForTimeout(100);
		}
		await page.waitForTimeout(1500);
		if (loads > 1) problems.push(`reloaded ${loads - 1} time(s) on its own`);
		const gameLoaded = await page.evaluate(() =>
			Boolean(document.querySelector('iframe[data-desktop-src][src]')),
		);
		if (gameLoaded) problems.push('loaded a desktop-only embed on a phone');
	} catch (error) {
		problems.push(error.message.split('\n')[0]);
	}
	await context.close();
	return problems;
}

/** Checks one page, retrying once on a passing blip; returns its line for the report */
async function checkWithRetry(path, device) {
	const label = `${path} (${device === SIDEWAYS ? 'sideways' : 'upright'})`;
	let problems = await checkPage(path, device);
	// One retry for a passing network blip. A 429 is never a blip, so it fails at
	// once: retried 20s later against a warm cache it would pass and hide the limit.
	// On 2026-11-07 Nginx Proxy Manager answered 429 to a cold-cache /work/ (a
	// WordPress-era limit_req on proxy host 15, since removed), and the retry hid it
	// for a day. A real crash or broken page fails again.
	const rateLimited = problems.some((problem) => problem.startsWith(RATE_LIMITED_LABEL));
	if (problems.length && !rateLimited) {
		console.log(`  retrying ${label}: ${problems.join('; ')}`);
		await new Promise((resolve) => setTimeout(resolve, 20_000));
		problems = await checkPage(path, device);
	}
	return { label, problems };
}

// Three pages at a time: one after another took about a minute of every deploy. Each
// page still gets its own context, so one page's state can't leak into another's.
let results;
try {
	results = await mapWithConcurrency(PAGES, 3, (entry) => checkWithRetry(...entry));
} finally {
	await browser.close();
}

const failures = [];
for (const { label, problems } of results) {
	if (problems.length) failures.push(`${label}: ${problems.join('; ')}`);
	else console.log(`  ok  ${label}`);
}

if (failures.length) {
	console.error('Phone check failed:');
	for (const failure of failures) console.error(`  ${failure}`);
	process.exit(1);
}
console.log('  every page held up on an iPhone');
