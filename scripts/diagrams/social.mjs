#!/usr/bin/env node
// Exports a post's rendered diagrams and charts as social-media JPEGs of their finished frame.
//
//   npm run diagrams:social -- <slug> [--out <dir>] [--only name,name]
//
// Reads the desktop SVGs (not .phone.svg) in public/images/<blog|newsletter|projects>/<slug>/
// and writes <name>.jpg, about 2400px wide on the site's black, to --out (default: a folder
// under the system temp dir, never public/). An animated chart builds in from empty and
// some marks exist only through their animation, so a plain screenshot or reduced motion
// shows the first frame: this pauses the SVG and seeks to where its animations end.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { firefox } from 'playwright';
import sharp from 'sharp';

import { FONTS, timeline } from '../animated-svg/page.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: { out: { type: 'string' }, only: { type: 'string' } },
});
const [slug] = positionals;
if (!slug || positionals.length > 1) {
	console.error('Usage: npm run diagrams:social -- <slug> [--out <dir>] [--only name,name]');
	process.exit(2);
}

const dir = ['blog', 'newsletter', 'projects']
	.map((collection) => path.join(root, 'public/images', collection, slug))
	.find((candidate) => existsSync(candidate));
if (!dir) throw new Error(`No public/images/{blog,newsletter,projects}/${slug}/ folder`);

const all = readdirSync(dir)
	.filter((file) => file.endsWith('.svg') && !file.endsWith('.phone.svg'))
	.map((file) => file.slice(0, -'.svg'.length))
	.sort();
const only = values.only?.split(',').map((name) => name.trim());
const missing = only?.filter((name) => !all.includes(name)) ?? [];
if (missing.length) throw new Error(`No ${missing.join(', ')} in ${dir} (has ${all.join(', ')})`);
const names = only ?? all;
if (!names.length) throw new Error(`No desktop SVGs in ${dir}`);

const out = path.resolve(values.out ?? path.join(tmpdir(), 'diagrams-social', slug));
if (out.startsWith(path.join(root, 'public') + path.sep))
	throw new Error('--out must be outside public/');
mkdirSync(out, { recursive: true });

/**
 * Where to stop the clock: the end of the last animation. A one-shot freezes on its final
 * value there; a figure that loops would wrap to its first frame, so it stops a hair before.
 */
function finishedAt(markup, name) {
	const { end, loops } = timeline(markup);
	const animated = /<(?:animate|animateTransform|animateMotion|set)\b/.test(markup);
	if (animated && end <= 0)
		throw new Error(`${name}: animated, but its animations have no measurable end`);
	return loops ? end - 0.01 : end;
}

const browser = await firefox.launch();
try {
	const page = await browser.newPage({
		viewport: { width: 1280, height: 800 },
		deviceScaleFactor: 2,
	});
	for (const name of names) {
		const markup = readFileSync(path.join(dir, `${name}.svg`), 'utf8');
		const time = finishedAt(markup, name);
		await page.setContent(
			`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>
				body { margin: 0; background: #000; }
				#frame { width: 1200px; padding: 40px; box-sizing: border-box; background: #000; }
				#frame svg { display: block; width: 100%; height: auto; }
			</style></head><body><div id="frame">${markup}</div></body></html>`,
			{ waitUntil: 'networkidle' },
		);
		await page.evaluate(async (t) => {
			await document.fonts.ready;
			const svg = document.querySelector('#frame svg');
			svg.pauseAnimations();
			svg.setCurrentTime(t);
		}, time);
		// A seek shows on the next paint, so let two frames go by before the screenshot
		await page.evaluate(
			() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
		);
		const file = path.join(out, `${name}.jpg`);
		const jpeg = await page.locator('#frame').screenshot({ type: 'jpeg', quality: 88 });
		const { channels } = await sharp(jpeg).stats();
		if (Math.max(...channels.map((channel) => channel.stdev)) < 4)
			throw new Error(`${name}: rendered blank at ${time}s`);
		writeFileSync(file, jpeg);
		console.log(`${file}  (finished frame at ${Math.round(time * 100) / 100}s)`);
	}
} finally {
	await browser.close();
}
