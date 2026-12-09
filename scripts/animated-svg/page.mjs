// Opens one of the site's animated SVGs (a diagram, chart or collage --post figure) in
// headless Chromium with its animations paused, so a tool can step it to any time t.
// The idea, a picture that is a pure function of time and can be checked frame by frame,
// is Lemo-Opuscar's (core/render/page.mjs, MIT, github.com/lemomo-ai/lemo-opuscar).
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';

/** The site's faces as a stylesheet URL, so text measures and looks as it does in a post. */
export const FONTS =
	'https://fonts.googleapis.com/css2?family=Anton&family=Hanken+Grotesk:wght@400;600;700&family=JetBrains+Mono:wght@400;700&display=block';

/**
 * Timeline of an SVG's SMIL animations, read from its markup.
 * `end` is when the last one finishes its first run (a counted repeatCount or a
 * repeatDur runs to its end; an indefinite repeat counts one run); `loops` says whether
 * any animation other than a filter boil repeats forever, so the figure starts over.
 * Throws on a begin or dur that isn't a plain offset (a click, another animation's end),
 * since the markup alone can't say when that runs.
 */
export function timeline(markup) {
	let end = 0;
	let loops = false;
	for (const [tag] of markup.matchAll(/<(?:animate|animateTransform|animateMotion|set)\b[^>]*>/g)) {
		const attr = (name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
		const seconds = (name) => {
			const value = attr(name)?.trim();
			// No dur, or dur="indefinite" on a <set>, holds its value from begin on
			if (value === undefined || value === 'indefinite') return 0;
			const match = value.match(/^(\d*\.?\d+)(ms|s)?$/);
			if (!match) throw new Error(`Can't time ${name}="${value}" in ${tag}`);
			return parseFloat(match[1]) / (match[2] === 'ms' ? 1000 : 1);
		};
		const begin = seconds('begin');
		const dur = seconds('dur');
		const repeatCount = attr('repeatCount');
		const run =
			attr('repeatDur') && attr('repeatDur') !== 'indefinite'
				? seconds('repeatDur')
				: repeatCount && repeatCount !== 'indefinite'
					? dur * parseFloat(repeatCount)
					: dur;
		end = Math.max(end, begin + run);
		// A boil re-seeds a filter forever; it never moves text, so it doesn't make the figure loop
		const boil = /attributeName="(seed|baseFrequency|scale)"/.test(tag);
		const forever = repeatCount === 'indefinite' || attr('repeatDur') === 'indefinite';
		if (forever && !boil) loops = true;
	}
	return { end, loops };
}

const MIME = {
	'.webp': 'image/webp',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.svg': 'image/svg+xml',
};

/**
 * A collage's pieces are linked by site path (/images/...), which a bare page can't resolve,
 * so they're inlined from public/ as data URIs. A path with no file there is left as is.
 */
export function inlineSiteImages(markup, publicDir = new URL('../../public/', import.meta.url)) {
	return markup.replace(/href="\/([^"]+\.(webp|png|jpg|svg))"/g, (whole, path, ext) => {
		const file = new URL(path, publicDir);
		if (!existsSync(file)) return whole;
		return `href="data:${MIME[`.${ext}`]};base64,${readFileSync(file).toString('base64')}"`;
	});
}

/** Launch Chromium with the SVG inline on a bare page, animations paused at 0. */
export async function openSvg(file, { scale = 1 } = {}) {
	const markup = inlineSiteImages(readFileSync(file, 'utf8'));
	const browser = await chromium.launch();
	const page = await browser.newPage({ deviceScaleFactor: scale });
	await page.setContent(
		`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>
			body { margin: 0; background: #000; }
			svg { display: block; }
			.anim-still { display: none; }
		</style></head><body>${markup}</body></html>`,
		{ waitUntil: 'networkidle' },
	);
	await page.evaluate(() => document.fonts.ready);
	await page.evaluate(() => document.querySelector('svg').pauseAnimations());
	const size = await page.evaluate(() => {
		const r = document.querySelector('svg').getBoundingClientRect();
		return { width: r.width, height: r.height };
	});
	await page.setViewportSize({ width: Math.ceil(size.width), height: Math.ceil(size.height) });
	return { browser, page, markup, size, ...timeline(markup) };
}

/**
 * Where to stop the clock to show an SVG's finished frame: the end of its last animation.
 * A one-shot freezes on its final value there; a figure that loops would wrap to its first
 * frame, so it stops a hair before. `name` labels the error for a figure it can't time.
 */
export function finishedAt(markup, name) {
	const { end, loops } = timeline(markup);
	const animated = /<(?:animate|animateTransform|animateMotion|set)\b/.test(markup);
	if (animated && end <= 0)
		throw new Error(`${name}: animated, but its animations have no measurable end`);
	return loops ? end - 0.01 : end;
}

/**
 * Pause the page's first SVG matching `selector` at second t, and resolve once that frame
 * has painted: a seek shows on the next paint, so two animation frames go by first.
 */
export async function seek(page, t, selector = 'svg') {
	await page.evaluate(
		([time, query]) =>
			new Promise((painted) => {
				const svg = document.querySelector(query);
				svg.pauseAnimations();
				svg.setCurrentTime(time);
				requestAnimationFrame(() => requestAnimationFrame(painted));
			}),
		[t, selector],
	);
}
