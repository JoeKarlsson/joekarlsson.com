// Measures what a visitor waits for, in Chromium driven by Puppeteer (it attaches through
// the tab target; any DevTools session attached straight to the page turns prerendering
// off: devtools_instrumentation.cc IsPrerenderAllowed). Puppeteer passes
// --use-mock-keychain itself, so no Keychain prompts.
// firstVisit: fresh profile, LCP of the page.
// click: open a page, read it, scroll a link into view, hover, press and release;
// wait = from the press to the next page's main content on screen (a prerendered page
// counts from activation). Phone-sized window, CPU slowed 4x.
// Usage: node scripts/slow-server.mjs dist 4781 &   then
//        node scripts/measure-wait.mjs http://localhost:4781 <label> [runs=3]
// Options: ONLY=first|click, HOVER=<ms before the press, 300>, CPU=<slowdown, 4>,
// REDUCED=1 (reduced motion: no page slide). Writes measure-wait-<label>.json.
// Baseline and ceiling, 2026-12-21: DECISIONS.md, Process.
import { chromium } from 'playwright';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const [base, label, runsArg] = process.argv.slice(2);
const RUNS = Number(runsArg ?? 3);
// Playwright's Chromium, driven by Puppeteer
const CHROME = chromium.executablePath();

const FIRST_VISITS = [
	'/',
	'/blog/',
	'/reviews/',
	'/work/',
	'/blog/homelab-network-setup/',
	'/reviews/the-departed/',
];
const CLICKS = [
	['/', '^/blog/[^/]+/$'],
	['/blog/', '^/blog/[^/]+/$'],
	['/reviews/', '^/reviews/[^/]+/$'],
	['/work/', '^/work/[^/]+/$'],
	['/blog/homelab-network-setup/', '^/blog/[^/]+/$'],
	['/reviews/the-departed/', '^/blog/$'],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (xs) => {
	const s = [...xs].sort((a, b) => a - b);
	return s[Math.floor(s.length / 2)];
};

const LCP = () =>
	new Promise((resolve) => {
		const nav = performance.getEntriesByType('navigation')[0];
		const activation = nav?.activationStart ?? 0;
		let lcp = 0;
		new PerformanceObserver((l) => {
			for (const e of l.getEntries()) lcp = Math.max(lcp, e.startTime);
		}).observe({ type: 'largest-contentful-paint', buffered: true });
		setTimeout(
			() =>
				resolve({
					timeOrigin: performance.timeOrigin,
					activation,
					lcp,
					visible: Math.max(lcp, activation),
				}),
			2500,
		);
	});

async function open() {
	const browser = await puppeteer.launch({ headless: true, executablePath: CHROME });
	const page = await browser.newPage();
	await page.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 });
	await page.emulateCPUThrottling(Number(process.env.CPU ?? 4));
	if (process.env.REDUCED)
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
	return { browser, page };
}

async function firstVisit(p) {
	const { browser, page } = await open();
	try {
		await page.goto(base + p, { waitUntil: 'load', timeout: 120000 });
		return (await page.evaluate(LCP)).lcp;
	} finally {
		await browser.close();
	}
}

async function click(from, pattern) {
	const { browser, page } = await open();
	try {
		await page.goto(base + from, { waitUntil: 'load', timeout: 120000 });
		await sleep(3000); // reading
		const href = await page.evaluate((pattern) => {
			const re = new RegExp(pattern);
			const a = [...document.querySelectorAll('a[href]')].find(
				(a) =>
					re.test(a.getAttribute('href')) &&
					a.getAttribute('href') !== location.pathname &&
					a.offsetParent,
			);
			if (!a) return null;
			a.scrollIntoView({ block: 'center' });
			a.setAttribute('data-measure-target', '');
			return a.getAttribute('href');
		}, pattern);
		if (!href) throw new Error(`no link ${pattern} on ${from}`);
		await sleep(1000); // the link comes into view, the eye lands on it
		const link = await page.$('[data-measure-target]');
		await link.hover();
		await sleep(Number(process.env.HOVER ?? 300)); // hover before the press
		const pressAt = Date.now();
		await link.click({ delay: 80 });
		let arrived = false;
		// The page's session closes while a prerendered page swaps in, so a failed check retries
		for (let i = 0; i < 2400 && !arrived; i++) {
			arrived = await page.evaluate((href) => location.pathname === href, href).catch(() => false);
			if (!arrived) await sleep(25);
		}
		if (!arrived) throw new Error(`clicking ${href} on ${from} never reached it`);
		const r = await page.evaluate(LCP);
		return {
			href,
			wait: r.timeOrigin + r.visible - pressAt,
			prerendered: r.activation > 0,
			toActivation: Math.round(r.timeOrigin + r.activation - pressAt),
			lcpAfterActivation: Math.round(r.lcp - r.activation),
		};
	} finally {
		await browser.close();
	}
}

const out = { label, base, at: new Date().toISOString(), firstVisit: {}, click: {} };
const only = process.env.ONLY;
if (only !== 'click')
	for (const p of FIRST_VISITS) {
		const xs = [];
		for (let i = 0; i < RUNS; i++) xs.push(await firstVisit(p));
		out.firstVisit[p] = Math.round(median(xs));
		console.log(`first visit ${p}: LCP ${out.firstVisit[p]}ms  [${xs.map(Math.round).join(', ')}]`);
	}
if (only !== 'first')
	for (const [from, pat] of CLICKS) {
		const rs = [];
		for (let i = 0; i < RUNS; i++) rs.push(await click(from, pat));
		const w = Math.round(median(rs.map((r) => r.wait)));
		out.click[`${from} -> ${rs[0].href}`] = {
			wait: w,
			runs: rs.map((r) => ({ wait: Math.round(r.wait), prerendered: r.prerendered })),
		};
		console.log(
			`click ${from} -> ${rs[0].href}: ${w}ms  [${rs.map((r) => Math.round(r.wait) + (r.prerendered ? 'P' : '') + `(act ${r.toActivation}, lcp+${r.lcpAfterActivation})`).join(', ')}]`,
		);
	}
fs.writeFileSync(`measure-wait-${label}.json`, JSON.stringify(out, null, 2));
