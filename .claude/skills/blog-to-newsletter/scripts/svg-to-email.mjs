// Rasterizes a post's SVG diagram into an email JPEG: 528px wide at 2x (1056px),
// on the site's black, with the fonts the diagrams use (Anton, Hanken Grotesk,
// Fraunces). Gmail and Outlook don't show SVG, so every diagram needs this copy.
//
//   node .claude/skills/blog-to-newsletter/scripts/svg-to-email.mjs <in.svg> <out.jpg>
//
// Use the desktop SVG, not the .phone.svg (too tall for an email). Needs ffmpeg and the network.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

import { finishedAt, seek } from '../../../../scripts/animated-svg/page.mjs';

const [svgPath, out] = process.argv.slice(2);
if (!svgPath?.endsWith('.svg') || !out?.endsWith('.jpg')) {
	console.error('usage: svg-to-email.mjs <in.svg> <out.jpg>');
	process.exit(1);
}
const fonts = 'family=Anton&family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Hanken+Grotesk:wght@400;600;700';
// Collages (scripts/collage/) link their cut-outs as site paths, which don't resolve on a blank page,
// and carry a finished still beside the live animation: inline the images and draw the still
const publicDir = fileURLToPath(new URL('../../../../public', import.meta.url));
const markup = readFileSync(svgPath, 'utf8')
	.replace(
		/href="(\/images\/[^"]+\.(webp|png|jpg))"/g,
		(_, path, ext) => `href="data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,${readFileSync(join(publicDir, path)).toString('base64')}"`,
	)
	.replace(/<g class="anim-live">[\s\S]*?<g class="anim-still" display="none">/, '<g class="anim-still">');
const work = mkdtempSync(join(tmpdir(), 'svg-to-email-'));
const browser = await chromium.launch();
try {
	const page = await browser.newPage({ viewport: { width: 528, height: 600 }, deviceScaleFactor: 2 });
	await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=block">
<style>:root{--font-anton:Anton,sans-serif;--font-hanken-grotesk:'Hanken Grotesk',sans-serif}
body{margin:0;background:#0a0a0a}svg{width:528px;height:auto;display:block}</style>${markup}`);
	// Animated charts draw in from empty, so a screenshot would catch frame one: seek to their finished frame
	await page.evaluate(() => document.fonts.ready);
	await seek(page, finishedAt(markup, svgPath));
	const png = join(work, 'diagram.png');
	await page.locator('svg').first().screenshot({ path: png });
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-q:v', '3', out]);
} finally {
	await browser.close();
	rmSync(work, { recursive: true, force: true });
}
console.log(out);
