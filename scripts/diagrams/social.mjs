#!/usr/bin/env node
// Exports a post's rendered diagrams and charts as social-media JPEGs of their finished frame.
//
//   npm run diagrams:social -- <slug> [--out <dir>] [--only name,name] [--phone]
//
// --phone exports the phone layouts (<name>.phone.svg) instead, 720px wide: a dense desktop
// chart's labels shrink below readable size in a phone feed, the phone layout's don't.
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

import { FONTS, finishedAt, seek } from '../animated-svg/page.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const { values, positionals } = parseArgs({
	allowPositionals: true,
	options: { out: { type: 'string' }, only: { type: 'string' }, phone: { type: 'boolean' } },
});
const [slug] = positionals;
if (!slug || positionals.length > 1) {
	console.error(
		'Usage: npm run diagrams:social -- <slug> [--out <dir>] [--only name,name] [--phone]',
	);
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

const browser = await firefox.launch();
try {
	const page = await browser.newPage({
		viewport: { width: 1280, height: 800 },
		deviceScaleFactor: 2,
	});
	for (const name of names) {
		const markup = readFileSync(
			path.join(dir, `${name}${values.phone ? '.phone' : ''}.svg`),
			'utf8',
		);
		const time = finishedAt(markup, name);
		await page.setContent(
			`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>
				body { margin: 0; background: #000; }
				#frame { width: ${values.phone ? 720 : 1200}px; padding: ${values.phone ? 24 : 40}px; box-sizing: border-box; background: #000; }
				#frame svg { display: block; width: 100%; height: auto; }
			</style></head><body><div id="frame">${markup}</div></body></html>`,
			{ waitUntil: 'networkidle' },
		);
		await page.evaluate(() => document.fonts.ready);
		await seek(page, time, '#frame svg');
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
