#!/usr/bin/env node
// Renders a post's diagrams from scripts/diagrams/<slug>/*.mjs.
//
//   npm run diagrams -- <slug>                     writes public/images/blog/<slug>/<name>.svg + .phone.svg (posts and talks)
//                                                   (newsletter/ for an issue, projects/ for a project page)
//   npm run diagrams -- <slug> --preview <file>    writes a review page with every figure at both sizes
//
// A figure file exports `alt` (the post's alt text), and `desktop` and `phone`,
// each { height, draw(f) }. Fails when any text overflows its box or the canvas.

import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { createFigure, DESKTOP_WIDTH, PHONE_WIDTH } from './draw.mjs';
import { MissingGlyph } from './handwriting.mjs';
import { phoneWithoutRepeatedTips } from './phone-tips.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');

const [slug, flag, previewPath] = process.argv.slice(2);
if (!slug || (flag && (flag !== '--preview' || !previewPath))) {
	console.error('Usage: npm run diagrams -- <slug> [--preview <file.html>]');
	process.exit(2);
}

// A path works too: tests/diagram-kit.test.ts renders a scratch figure from the temp dir, since
// one made in scripts/diagrams raced the tests that list it (chart-alt-sync, 2026-12-04)
const figureDir = path.resolve(here, slug);
const names = readdirSync(figureDir)
	// Files starting with _ are helpers shared by a post's figures, not figures
	.filter((file) => file.endsWith('.mjs') && !file.startsWith('_'))
	.map((file) => file.replace(/\.mjs$/, ''))
	.sort();

const LAYOUTS = [
	['desktop', DESKTOP_WIDTH, ''],
	['phone', PHONE_WIDTH, '.phone'],
];

/** Every figure of the post in one hand: { rendered, problems } (problems not printed yet). */
async function renderAll(hand) {
	const problems = [];
	const rendered = [];
	for (const name of names) {
		const figure = await import(pathToFileURL(path.join(figureDir, `${name}.mjs`)).href);
		for (const key of ['alt', 'desktop', 'phone']) {
			if (!figure[key]) throw new Error(`${slug}/${name}.mjs exports no ${key}`);
		}
		const svgs = {};
		for (const [layout, width] of LAYOUTS) {
			const f = createFigure({
				id: `${slug}-${name}-${layout}`,
				width,
				height: figure[layout].height,
				hand,
			});
			figure[layout].draw(f);
			svgs[layout] = f.toString(figure.alt);
			for (const issue of f.issues) problems.push(`${slug}/${name} ${layout}: ${issue}`);
		}
		// The phone copy reads its hover records from the desktop copy (phone-tips.mjs)
		svgs.phone = phoneWithoutRepeatedTips(svgs.desktop, svgs.phone);
		rendered.push({ name, alt: figure.alt, ...svgs });
	}
	return { rendered, problems };
}

// Joe's hand, unless a callout needs a letter he hasn't drawn yet: then the whole post is
// written in Kalam, since a post's callouts all share one hand (DECISIONS 2026-11-27)
let result;
try {
	result = await renderAll('joe');
} catch (error) {
	if (!(error instanceof MissingGlyph)) throw error;
	console.log(`${error.message}, so ${slug}'s callouts are in Kalam until Joe draws it`);
	result = await renderAll('kalam');
}
const { rendered, problems } = result;
for (const problem of problems) console.error(problem);

if (!flag) {
	const isPost = (dir) =>
		['md', 'mdx'].some((ext) => existsSync(path.join(root, 'src/content', dir, `${slug}.${ext}`)));
	const collection = isPost('newsletter')
		? 'newsletter'
		: isPost('blog') || isPost('talks')
			? 'blog'
			: 'projects';
	const written = [];
	for (const fig of rendered) {
		for (const [layout, , suffix] of LAYOUTS) {
			const out = path.join(root, 'public/images', collection, slug, `${fig.name}${suffix}.svg`);
			mkdirSync(path.dirname(out), { recursive: true });
			writeFileSync(out, fig[layout]);
			written.push(out);
		}
	}
	// A fresh render has no JK mark, and tests/watermark.test.ts fails any diagram without one
	execFileSync(process.execPath, [path.join(root, 'scripts/watermark-diagrams.mjs'), ...written], {
		cwd: root,
		stdio: 'inherit',
	});
}

if (flag) {
	writeFileSync(previewPath, previewPage(slug, rendered));
	console.log(`Preview: ${previewPath}`);
} else {
	console.log(`Rendered ${rendered.length} figures for ${slug}`);
	// Posts inline their diagrams at build time (rehype-inline-diagrams), but Astro caches
	// rendered markdown in .astro and node_modules/.astro without tracking the SVG files;
	// either cache left behind ships the old figure
	for (const cache of ['.astro', 'node_modules/.astro'])
		rmSync(path.join(root, cache), { recursive: true, force: true });
	console.log('Cleared .astro and node_modules/.astro so the next build inlines the new figures.');
}
if (problems.length) {
	console.error(`${problems.length} layout problem(s): move or resize the parts named above.`);
	process.exit(1);
}

function previewPage(title, figures) {
	const sections = figures
		.map(
			(fig) => `<section><h2>${fig.name}</h2><p class="alt">${fig.alt}</p><div class="views">
<figure class="wide diagram">${fig.desktop}<figcaption>Desktop and iPad, 640px post column</figcaption></figure>
<figure class="phone diagram">${fig.phone}<figcaption>Phone, 343px</figcaption></figure></div></section>`,
		)
		.join('\n');
	return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} diagrams</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Fraunces:opsz,wght@9..144,400..700&family=Hanken+Grotesk:wght@400;600;700&family=JetBrains+Mono&display=swap">
<style>
:root { color-scheme: dark; }
body { margin: 0; background: #000; color: #ededed; font: 18px/1.6 Fraunces, Georgia, serif; }
main { max-width: 1080px; margin: 0 auto; padding: 48px max(16px, env(safe-area-inset-left, 0px)) 96px; }
h1, h2 { font-family: Anton, Impact, sans-serif; font-weight: 400; text-transform: uppercase; line-height: 1; margin: 0; }
h1 { font-size: clamp(2.5rem, 2rem + 3vw, 4rem); }
h2 { font-size: 2rem; margin-top: 80px; }
.alt { max-width: 40em; color: #a3a3a3; font: 15px/1.5 'Hanken Grotesk', sans-serif; }
.views { display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start; }
figure { margin: 0; display: grid; gap: 8px; min-width: 0; }
.wide { flex: 1 1 520px; max-width: 640px; } .phone { flex: 0 1 343px; }
svg { display: block; width: 100%; height: auto; }
figcaption { font: 14px 'Hanken Grotesk', sans-serif; color: #a3a3a3; }
/* The same boil as the site (motion.css), so a preview moves like the post will */
@media (prefers-reduced-motion: no-preference) {
	figure :is(.d-flow, .d-callout, .d-paper) { filter: url(#boil); }
}
</style>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="boil" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="1" seed="11" result="w"><animate attributeName="seed" values="11;22;33" dur="0.5s" calcMode="discrete" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="w" scale="5"/></filter></defs></svg>
<main><h1>${title}</h1>
${sections}
</main>${chartTipsScript(figures)}`;
}

/**
 * Charts with hover cards (a g[data-tips]) get the site's own chart-tips.ts in the preview,
 * types stripped, so hovering works there as it will in the post.
 */
function chartTipsScript(figures) {
	if (!figures.some((fig) => fig.desktop.includes('data-tips'))) return '';
	const require = createRequire(import.meta.url);
	const ts = require('typescript');
	const source = readFileSync(path.join(root, 'src/scripts/chart-tips.ts'), 'utf8');
	const { outputText } = ts.transpileModule(source, {
		compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
	});
	return `\n<script type="module">${outputText}\ninitChartTips();</script>`;
}
