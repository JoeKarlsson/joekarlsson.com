// A page holds its first paint until the site nav (id="main-nav") and, where there is one,
// the section header (id="first-screen") are parsed: <link rel="expect" blocking="render">.
// On a slow connection Chrome painted while the HTML was still arriving: the nav was drawn
// with its first links and widened as the rest came in (0.005), and PosterHero, whose pink
// band CSS moves above the panel on wide screens, drew the panel first, then the band pushed
// it down 129px (0.03-0.09 on /uses/).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { htmlFiles } from './html-files.mjs';

const MARKERS = ['main-nav', 'first-screen'];
const VIEWPORT = /<meta name="viewport"[^>]*>/;

/** The page with a render block after its viewport meta for each marker it has. */
export function withFirstScreenExpect(html) {
	const tags = MARKERS.filter((id) => html.includes(`id="${id}"`))
		.map((id) => `<link rel="expect" href="#${id}" blocking="render">`)
		.filter((tag) => !html.includes(tag));
	if (tags.length === 0) return html;
	if (!VIEWPORT.test(html))
		throw new Error(
			'expect-first-screen: page has a nav or first screen but no viewport meta to place its render block after',
		);
	return html.replace(VIEWPORT, (meta) => meta + tags.join(''));
}

export default function expectFirstScreen() {
	return {
		name: 'expect-first-screen',
		hooks: {
			'astro:build:done': ({ dir, logger }) => {
				let count = 0;
				for (const file of htmlFiles(fileURLToPath(dir))) {
					const html = readFileSync(file, 'utf8');
					const next = withFirstScreenExpect(html);
					if (next !== html) {
						writeFileSync(file, next);
						count++;
					}
				}
				logger.info(`Held first paint for the nav and first screen on ${count} pages`);
			},
		},
	};
}
