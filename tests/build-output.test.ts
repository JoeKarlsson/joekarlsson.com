import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import {
	filteredAreaRatio,
	MAX_FILTERED_AREA_PER_FIGURE,
	withoutStillCopies,
} from './svg-filter-area';
import { resolve } from 'path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { ART_PIECES } from '../src/data/art';
import { coverage, papers } from '../src/data/coverage';

const dist = resolve(import.meta.dirname, '..', 'dist');

function readDist(path: string): string {
	return readFileSync(resolve(dist, path), 'utf-8');
}

/** Every distinct stylesheet the site ships: pages carry theirs inline (astro.config.mjs
 * inlineStylesheets), plus any CSS file left in _astro. */
function siteCss(): string {
	const blocks = new Set<string>();
	for (const file of readdirSync(dist, { recursive: true, encoding: 'utf-8' })) {
		if (file.endsWith('.css')) blocks.add(readDist(file));
		if (!file.endsWith('.html')) continue;
		for (const [, css] of readDist(file).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))
			blocks.add(css);
	}
	return [...blocks].join('\n');
}

describe('robots.txt', () => {
	const content = readDist('robots.txt');

	it('exists in dist/', () => {
		expect(existsSync(resolve(dist, 'robots.txt'))).toBe(true);
	});

	it('allows all user agents', () => {
		expect(content).toContain('User-agent: *');
		expect(content).toContain('Allow: /');
	});

	it('blocks search and query paths', () => {
		expect(content).toContain('Disallow: /search/');
		expect(content).toContain('Disallow: /?s=');
	});

	it('blocks only the training crawlers DECISIONS.md names (2026-12-01)', () => {
		const groups = content.split(/\n\s*\n/).filter((group) => group.includes('User-agent:'));
		const blocked = groups
			.filter((group) => /^Disallow: \/$/m.test(group))
			.flatMap((group) => [...group.matchAll(/^User-agent: (.+)$/gm)].map((m) => m[1]));
		expect(blocked.sort()).toEqual(['Amazonbot', 'Bytespider', 'CCBot', 'meta-externalagent']);
	});

	it("keeps the training crawlers it allows off Joe's art (2026-12-14)", () => {
		const art = content.split(/\n\s*\n/).find((group) => group.includes('Disallow: /art/'));
		expect(art).toBeDefined();
		const agents = [...art!.matchAll(/^User-agent: (.+)$/gm)].map((m) => m[1]);
		expect(agents.sort()).toEqual(['Applebot-Extended', 'ClaudeBot', 'GPTBot', 'Google-Extended']);
		expect(art).toContain('Disallow: /images/art/');
		expect(art).toContain('Disallow: /og/images/art/');
		expect(art).toContain('Disallow: /reviews/');
		// A named group replaces *, so it has to keep the search-path rules too
		expect(art).toContain('Disallow: /search/');
	});

	it('references the sitemap with correct URL', () => {
		expect(content).toMatch(/Sitemap:\s*https:\/\/www\.joekarlsson\.com\/sitemap-index\.xml/);
	});

	it('references llms.txt files', () => {
		expect(content).toMatch(/# LLMs-Txt:\s*https:\/\/www\.joekarlsson\.com\/llms\.txt/);
		expect(content).toMatch(/# LLMs-Full-Txt:\s*https:\/\/www\.joekarlsson\.com\/llms-full\.txt/);
	});

	it('does not block critical paths', () => {
		expect(content).not.toContain('Disallow: /blog');
		expect(content).not.toContain('Disallow: /about');
		expect(content).not.toContain('Disallow: /rss.xml');
	});
});

describe("Joe's art reserved from AI training (2026-12-14)", () => {
	it('tags every art page, and only those, noai and tdm-reservation', () => {
		const artPages = readdirSync(resolve(dist, 'art'), { recursive: true })
			.map(String)
			.filter((file) => file.endsWith('index.html'));
		expect(artPages.length).toBeGreaterThan(ART_PIECES.length);
		const untagged = artPages.filter((file) => {
			const html = readDist(`art/${file}`);
			return (
				!html.includes('<meta name="robots" content="noai, noimageai"') ||
				!html.includes('<meta name="tdm-reservation" content="1"') ||
				!/<meta name="robots" content="index, follow/.test(html)
			);
		});
		expect(untagged).toEqual([]);
		const review = readDist('reviews/index.html');
		expect(review).toContain('<meta name="tdm-reservation" content="1"');
		expect(review).toMatch(/<meta name="robots" content="index, follow/);
		const post = readDist('about/index.html');
		expect(post).not.toContain('noai');
		expect(post).not.toContain('tdm-reservation');
	});

	it('serves a TDMRep file reserving the art pages and images', () => {
		const rules = JSON.parse(readDist('.well-known/tdmrep.json'));
		expect(rules).toEqual([
			{ location: '/art/*', 'tdm-reservation': 1 },
			{ location: '/images/art/*', 'tdm-reservation': 1 },
			{ location: '/og/images/art/*', 'tdm-reservation': 1 },
			{ location: '/reviews/*', 'tdm-reservation': 1 },
		]);
	});

	it("keeps the no-training field in the smaller copies of Joe's art", () => {
		const copies = ART_PIECES.flatMap(({ image }) => [
			image.src.replace(/\.webp$/, '.400w.webp'),
			`/og${image.src.replace(/\.webp$/, '.jpg')}`,
		]);
		const unmarked = copies.filter(
			(copy) => !readFileSync(resolve(dist, copy.slice(1))).includes('DMI-PROHIBITED-AIMLTRAINING'),
		);
		expect(unmarked).toEqual([]);
	});
});

describe('sitemap', () => {
	it('sitemap-index.xml exists', () => {
		expect(existsSync(resolve(dist, 'sitemap-index.xml'))).toBe(true);
	});

	it('sitemap-0.xml exists', () => {
		expect(existsSync(resolve(dist, 'sitemap-0.xml'))).toBe(true);
	});

	it('sitemap index references sub-sitemaps', () => {
		const index = readDist('sitemap-index.xml');
		expect(index).toContain('<sitemapindex');
		expect(index).toContain('sitemap-0.xml');
	});

	it('sitemap-0 contains blog URLs', () => {
		const sitemap = readDist('sitemap-0.xml');
		expect(sitemap).toContain('https://www.joekarlsson.com/blog/');
	});

	it('sitemap-0 contains main pages', () => {
		const sitemap = readDist('sitemap-0.xml');
		expect(sitemap).toContain('https://www.joekarlsson.com/about/');
		expect(sitemap).toContain('https://www.joekarlsson.com/work/');
		expect(sitemap).toContain('https://www.joekarlsson.com/uses/');
		expect(sitemap).toContain('https://www.joekarlsson.com/contact/');
	});

	it('all sitemap URLs use the correct domain', () => {
		const sitemap = readDist('sitemap-0.xml');
		const urls = sitemap.match(/<loc>(.*?)<\/loc>/g) || [];
		expect(urls.length).toBeGreaterThan(0);
		for (const url of urls) {
			expect(url).toContain('https://www.joekarlsson.com/');
		}
	});

	it('sitemap has a reasonable number of URLs', () => {
		const sitemap = readDist('sitemap-0.xml');
		const urls = sitemap.match(/<loc>/g) || [];
		expect(urls.length).toBeGreaterThan(10);
	});
});

describe('RSS feed', () => {
	const content = readDist('rss.xml');

	it('exists in dist/', () => {
		expect(existsSync(resolve(dist, 'rss.xml'))).toBe(true);
	});

	it('is valid XML with RSS structure', () => {
		expect(content).toContain('<?xml');
		expect(content).toContain('<rss');
		expect(content).toContain('<channel>');
	});

	it('has correct title and description', () => {
		expect(content).toContain('<title>Joe Karlsson</title>');
		expect(content).toContain('<description>');
	});

	it('contains blog post items', () => {
		const items = content.match(/<item>/g) || [];
		expect(items.length).toBeGreaterThan(5);
	});

	it('items have required fields', () => {
		expect(content).toContain('<title>');
		expect(content).toContain('<link>');
		expect(content).toContain('<pubDate>');
	});

	it('links use correct domain', () => {
		const links = content.match(/<link>(.*?)<\/link>/g) || [];
		for (const link of links) {
			if (link.includes('http')) {
				expect(link).toContain('https://www.joekarlsson.com/');
			}
		}
	});

	it('references the XSL stylesheet', () => {
		expect(content).toContain('rss-style.xsl');
	});
});

describe('llms.txt', () => {
	const content = readDist('llms.txt');

	it('exists in dist/', () => {
		expect(existsSync(resolve(dist, 'llms.txt'))).toBe(true);
	});

	it('starts with a heading', () => {
		expect(content).toMatch(/^# Joe Karlsson/);
	});

	it('contains key sections', () => {
		expect(content).toContain('## Pages');
		expect(content).toContain('## Areas of Expertise');
		expect(content).toContain('## Selected Works');
		expect(content).toContain('## Newsletter');
	});

	it('references all main pages', () => {
		expect(content).toContain('joekarlsson.com/blog');
		expect(content).toContain('joekarlsson.com/about');
		expect(content).toContain('joekarlsson.com/work');
		expect(content).toContain('joekarlsson.com/uses');
		expect(content).toContain('joekarlsson.com/contact');
	});

	it('links to llms-full.txt', () => {
		expect(content).toContain('llms-full.txt');
	});
	it('lists every indexed top-level page', () => {
		const pages = readdirSync(dist, { withFileTypes: true })
			.filter((d) => d.isDirectory() && existsSync(resolve(dist, d.name, 'index.html')))
			.filter((d) => !readDist(`${d.name}/index.html`).includes('noindex'))
			.map((d) => `joekarlsson.com/${d.name}/)`);
		expect(pages.length).toBeGreaterThan(5);
		expect(pages.filter((page) => !content.includes(page))).toEqual([]);
	});
});

describe('llms-full.txt', () => {
	const content = readDist('llms-full.txt');

	it('exists in dist/', () => {
		expect(existsSync(resolve(dist, 'llms-full.txt'))).toBe(true);
	});

	it('is longer than llms.txt', () => {
		const short = readDist('llms.txt');
		expect(content.length).toBeGreaterThan(short.length);
	});

	it('contains detailed sections', () => {
		expect(content).toContain('## About Joe Karlsson');
		expect(content).toContain('## Professional Experience');
		expect(content).toContain('## Blog Topics');
		expect(content).toContain('### Most Read');
		expect(content).toContain('### All Posts');
	});

	// Built from the site, so a new post, issue or page shows up without a hand edit
	it('links every blog post and newsletter issue', () => {
		const slugsIn = (dir: string) =>
			readdirSync(resolve(dist, dir), { withFileTypes: true })
				.filter((d) => d.isDirectory() && existsSync(resolve(dist, dir, d.name, 'index.html')))
				.map((d) => `/${dir}/${d.name}/`);
		const missing = [...slugsIn('blog'), ...slugsIn('newsletter')]
			.filter((path) => !/\/(category|written-for)\//.test(path))
			.filter((path) => !content.includes(`joekarlsson.com${path})`));
		// TL;DR in Tech back issues are noindex and only counted
		const unlisted = missing.filter(
			(path) => !readDist(`${path.slice(1)}index.html`).includes('noindex'),
		);
		expect(unlisted).toEqual([]);
	});

	it('names no GitHub or container count by hand', () => {
		expect(content).not.toMatch(/\d+\+ (stars|containers|followers on GitHub)/);
	});
});

describe('Markdown copies for agents', () => {
	it('writes the page as Markdown with its title, description and URL', () => {
		const about = readDist('about.md');
		expect(about).toMatch(
			/^---\ntitle: "About"\ndescription: ".+"\nurl: https:\/\/www\.joekarlsson\.com\/about\/\n---/,
		);
		expect(about).toContain('# About');
		expect(about).not.toMatch(/<script|<svg|<button/);
		expect(existsSync(resolve(dist, 'index.md'))).toBe(true);
		expect(existsSync(resolve(dist, 'work/mikrotik-api-client.md'))).toBe(true);
		expect(readDist('about/index.html.md')).toBe(about);
	});

	it('turns each diagram into its label once, not once per desktop and phone drawing', () => {
		const post = readDist('blog/homelab-two-years-later.md');
		const labels = post.match(/^_Diagram: .{40}/gm) ?? [];
		expect(labels.length).toBeGreaterThan(0);
		expect(new Set(labels).size).toBe(labels.length);
		expect(post).toMatch(/^\| .+ \|$/m);
		expect(post).not.toMatch(/\[\]\(/);
	});

	// Boxes the layout places apart (a date, then a title) have no space between them in
	// the HTML, so the copies used to read "2026My Homelab" or "LinkedInProfessional"
	it('keeps text from separate boxes apart', () => {
		expect(readDist('contact.md')).toContain(
			'[LinkedIn](https://www.linkedin.com/in/joekarlsson/): Work, talks & AI agents',
		);
		expect(readDist('resume.md')).toMatch(/2024–2026 Remote/);
		for (const page of ['blog.md', 'work.md', 'newsletter.md', 'index.md', 'about.md']) {
			const text = readDist(page);
			expect(text.match(/[\w.,:]\[(?!\])|\)\[/g), page).toBeNull();
			expect(text, page).not.toMatch(/\b\d{4}[A-Z][a-z]/);
		}
	});

	it('links every indexed page to a Markdown copy that exists, and skips noindex pages', () => {
		for (const page of [
			'index.html',
			'about/index.html',
			'blog/homelab-two-years-later/index.html',
		]) {
			const href = readDist(page).match(
				/<link rel="alternate" type="text\/markdown" href="([^"]+)"/,
			)?.[1];
			expect(href, page).toBeDefined();
			expect(existsSync(resolve(dist, new URL(href!).pathname.slice(1))), href).toBe(true);
		}
		expect(readDist('404.html')).not.toContain('text/markdown');
		expect(existsSync(resolve(dist, '404.md'))).toBe(false);
	});
});

describe('critical pages exist', () => {
	const requiredPages = [
		'index.html',
		'blog/index.html',
		'about/index.html',
		'work/index.html',
		'work/adult-swim-bumper/index.html',
		'work/followspot/index.html',
		'uses/index.html',
		'contact/index.html',
		'talks/index.html',
		'privacy-policy/index.html',
		'404.html',
	];

	for (const page of requiredPages) {
		it(`${page} exists`, () => {
			expect(existsSync(resolve(dist, page))).toBe(true);
		});
	}
});

describe('site.webmanifest', () => {
	it('is valid JSON', () => {
		const raw = readDist('site.webmanifest');
		expect(() => JSON.parse(raw)).not.toThrow();
	});

	it('has required PWA fields', () => {
		const manifest = JSON.parse(readDist('site.webmanifest'));
		expect(manifest.name).toBe('Joe Karlsson');
		expect(manifest.short_name).toBeDefined();
		expect(manifest.icons).toBeInstanceOf(Array);
		expect(manifest.icons.length).toBeGreaterThan(0);
		expect(manifest.display).toBeDefined();
		expect(manifest.theme_color).toBeDefined();
		expect(manifest.background_color).toBeDefined();
	});

	it('pins its identity and start page, and offers a maskable icon for Android', () => {
		const manifest = JSON.parse(readDist('site.webmanifest'));
		expect(manifest.id).toBe('/');
		expect(manifest.start_url).toBe('/');
		expect(manifest.scope).toBe('/');
		expect(manifest.description).toBeTruthy();
		const purposes = manifest.icons.map((icon: { purpose?: string }) => icon.purpose);
		expect(purposes).toContain('maskable');
	});

	it('icon files actually exist', () => {
		const manifest = JSON.parse(readDist('site.webmanifest'));
		for (const icon of manifest.icons) {
			const iconPath = icon.src.startsWith('/') ? icon.src.slice(1) : icon.src;
			expect(existsSync(resolve(dist, iconPath))).toBe(true);
		}
	});
});

describe('SEO meta tags', () => {
	const homepage = readDist('index.html');

	it('homepage has title tag', () => {
		expect(homepage).toMatch(/<title>.*Joe Karlsson.*<\/title>/);
	});

	it('homepage has meta description', () => {
		expect(homepage).toMatch(/<meta\s+name="description"\s+content="[^"]+"/);
	});

	it('homepage has canonical URL', () => {
		expect(homepage).toMatch(/<link\s+rel="canonical"\s+href="https:\/\/www\.joekarlsson\.com/);
	});

	it('homepage has Open Graph tags', () => {
		expect(homepage).toMatch(/<meta\s+property="og:title"/);
		expect(homepage).toMatch(/<meta\s+property="og:description"/);
		expect(homepage).toMatch(/<meta\s+property="og:url"/);
	});

	it('homepage links to RSS feed', () => {
		expect(homepage).toMatch(/<link[^>]*type="application\/rss\+xml"/);
	});

	it('homepage links to sitemap', () => {
		expect(homepage).toMatch(/<link[^>]*rel="sitemap"/);
	});

	it('blog posts have meta descriptions', () => {
		const blogDir = resolve(dist, 'blog');
		const posts = readdirSync(blogDir, { withFileTypes: true })
			.filter((e) => e.isDirectory() && e.name !== 'category')
			.map((e) => e.name)
			.filter((post) => existsSync(resolve(blogDir, post, 'index.html')));
		for (const post of posts.slice(0, 5)) {
			const postHtml = readDist(`blog/${post}/index.html`);
			expect(postHtml).toMatch(/<meta\s+name="description"/);
			expect(postHtml).toMatch(/<title>/);
		}
	});
});

// The head tags every main page needs for search and link previews. These were
// browser tests (e2e/seo.spec.ts); reading the built HTML checks the same thing in milliseconds.
describe('main page head tags', () => {
	// The attribute value of the first tag matching a selector-like attribute pair, in any attribute order
	function headValue(html: string, tag: string, key: string, name: string, valueAttr: string) {
		for (const element of html.match(new RegExp(`<${tag}\\s[^>]*>`, 'g')) ?? []) {
			if (!element.includes(`${key}="${name}"`)) continue;
			return element.match(new RegExp(`\\s${valueAttr}="([^"]*)"`))?.[1];
		}
		return undefined;
	}
	const meta = (html: string, key: string, name: string) =>
		headValue(html, 'meta', key, name, 'content');
	const link = (html: string, rel: string) => headValue(html, 'link', 'rel', rel, 'href');

	for (const page of ['', 'blog/', 'about/', 'work/', 'uses/', 'contact/']) {
		it(`/${page} has a title, description, Open Graph, Twitter and canonical tags`, () => {
			const html = readDist(`${page}index.html`);
			const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
			expect(title.length).toBeGreaterThan(10);
			expect(title.length).toBeLessThan(70);
			const description = meta(html, 'name', 'description') ?? '';
			expect(description.length).toBeGreaterThan(50);
			expect(description.length).toBeLessThan(300);
			for (const property of ['og:title', 'og:description', 'og:type']) {
				expect(meta(html, 'property', property), property).toBeTruthy();
			}
			expect(meta(html, 'property', 'og:url')).toMatch(/^https:/);
			expect(meta(html, 'name', 'twitter:card')).toBeTruthy();
			expect(meta(html, 'name', 'twitter:title')).toBeTruthy();
			expect(link(html, 'canonical')).toMatch(/^https:/);
		});
	}

	it("/resume/'s ProfilePage names Joe as its mainEntity, as Google requires", () => {
		const html = readDist('resume/index.html');
		const json = html.match(
			/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
		)?.[1];
		const graph = JSON.parse(json ?? '{}')['@graph'] as Record<string, unknown>[];
		const person = graph.find((node) => node['@type'] === 'Person');
		const profile = graph.find((node) => node['@type'] === 'ProfilePage');
		expect(profile?.mainEntity).toEqual({ '@id': person?.['@id'] });
	});

	it("a film review marks up Joe's stars as a Review of the Movie, for Google's review snippets", () => {
		const html = readDist('reviews/the-little-hours/index.html');
		const json = html.match(
			/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
		)?.[1];
		const graph = JSON.parse(json ?? '{}')['@graph'] as Record<string, unknown>[];
		const review = graph.find((node) => node['@type'] === 'Review');
		expect(review?.itemReviewed).toMatchObject({ '@type': 'Movie', name: 'The Little Hours' });
		expect(review?.reviewRating).toMatchObject({
			'@type': 'Rating',
			ratingValue: 3,
			bestRating: 5,
		});
	});

	it('an art piece has a breadcrumb through Art and its category, for the trail Google shows above the result', () => {
		const html = readDist('art/crop-art/30th-anniversary-of-fargo/index.html');
		const json = html.match(
			/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
		)?.[1];
		const graph = JSON.parse(json ?? '{}')['@graph'] as Record<string, unknown>[];
		const crumbs = graph.find((node) => node['@type'] === 'BreadcrumbList')?.itemListElement as
			{ name: string; item?: string }[] | undefined;
		expect(crumbs?.map((c) => [c.name, c.item])).toEqual([
			['Home', 'https://www.joekarlsson.com'],
			['Art', 'https://www.joekarlsson.com/art/'],
			['Crop art', 'https://www.joekarlsson.com/art/crop-art/'],
			['30th Anniversary of Fargo', undefined],
		]);
	});

	it('the homepage has an og:image, and its width and height come together', () => {
		const html = readDist('index.html');
		expect(meta(html, 'property', 'og:image')).toMatch(/^https:.*\.(png|jpe?g|webp|gif)/i);
		const hasWidth = meta(html, 'property', 'og:image:width') !== undefined;
		const hasHeight = meta(html, 'property', 'og:image:height') !== undefined;
		expect(hasWidth).toBe(hasHeight);
	});

	it("a review's share card is its backdrop graded pink and black", async () => {
		const html = readDist('reviews/kundun/index.html');
		const card = new URL(meta(html, 'property', 'og:image') ?? '').pathname;
		const [red, green, blue] = (await sharp(resolve(dist, card.slice(1))).stats()).channels;
		// Pink: green well under red, blue near red (graded ~0.5 and ~0.9; Kundun's natural
		// backdrop is 0.74 and 0.34)
		expect(green.mean / red.mean).toBeLessThan(0.6);
		expect(blue.mean / red.mean).toBeGreaterThan(0.8);
	});

	it('the homepage links a favicon, an apple touch icon and a manifest that exist', () => {
		const html = readDist('index.html');
		expect(link(html, 'icon')).toBeTruthy();
		for (const rel of ['apple-touch-icon', 'manifest']) {
			const href = link(html, rel) ?? '';
			expect(href, rel).toMatch(/^\//);
			expect(existsSync(resolve(dist, href.slice(1).split('?')[0])), href).toBe(true);
		}
	});

	it('a blog post carries structured data that parses', () => {
		const html = readDist('blog/recording-setup-tour/index.html');
		const blocks = [
			...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g),
		];
		expect(blocks.length).toBeGreaterThan(0);
		for (const [, json] of blocks) expect(() => JSON.parse(json)).not.toThrow();
	});
});

describe('build output structure', () => {
	it('has _astro directory for assets', () => {
		expect(existsSync(resolve(dist, '_astro'))).toBe(true);
	});

	it('has favicon files', () => {
		expect(existsSync(resolve(dist, 'favicon.svg'))).toBe(true);
		expect(existsSync(resolve(dist, 'favicon-32x32.png'))).toBe(true);
	});

	it('has site.webmanifest', () => {
		expect(existsSync(resolve(dist, 'site.webmanifest'))).toBe(true);
	});

	it('blog posts have been generated', () => {
		const blogDir = resolve(dist, 'blog');
		const entries = readdirSync(blogDir).filter((e) => e !== 'index.html');
		expect(entries.length).toBeGreaterThan(10);
	});

	// Search Console listed these as "Excluded by noindex" instead of following them
	// (2026-11-27); moved pages are Caddy 301s
	it('builds no meta-refresh redirect pages', () => {
		const stubs = builtPages.filter((file) => readDist(file).includes('http-equiv="refresh"'));
		expect(stubs).toEqual([]);
	});

	it('301s every moved page in the Caddyfile to a page that exists', () => {
		const caddyfile = readFileSync(resolve(import.meta.dirname, '..', 'Caddyfile'), 'utf-8');
		const targets = [...caddyfile.matchAll(/^\t\t~\^\S+ (\/\S*)$/gm)].map((m) => m[1]);
		expect(targets.length).toBeGreaterThan(20);
		for (const target of targets) {
			expect(existsSync(resolve(dist, target.slice(1), 'index.html')), target).toBe(true);
		}
	});
});

describe('talk pages', () => {
	const MOVED = [
		'mongodb-schema-design-best-practices',
		'from-sql-to-nosql-a-gentle-introduction-for-devs',
		'the-art-of-computer-science',
		'bechdel-io-how-we-used-javascript-to-help-make-film-more-inclusive',
		'an-introduction-to-iot-internet-of-toilets',
		'building-high-performance-react-applications',
	];
	// Written straight onto /talks/, never a blog post
	const NEW = ['building-your-first-graphql-client-in-javascript'];
	const talkPages = readdirSync(resolve(dist, 'talks'), { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name);

	it('builds every talk write-up at /talks/<slug>/', () => {
		expect(talkPages.sort()).toEqual([...MOVED, ...NEW].sort());
	});

	it('301s each old /blog/ URL to its /talks/ page', () => {
		const caddyfile = readFileSync(resolve(import.meta.dirname, '..', 'Caddyfile'), 'utf-8');
		for (const slug of MOVED) {
			expect(caddyfile).toContain(`/${slug}/?$ /talks/${slug}/`);
		}
	});

	it('gives every talk page valid VideoObject JSON-LD, with chapters as Clips', () => {
		let clips = 0;
		for (const slug of talkPages) {
			const html = readDist(`talks/${slug}/index.html`);
			const graph = [
				...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
			].flatMap((m) => JSON.parse(m[1])['@graph'] ?? []);
			const videos = graph.filter((node: { '@type': string }) => node['@type'] === 'VideoObject');
			expect(videos.length, slug).toBeGreaterThan(0);
			for (const video of videos) {
				for (const field of ['name', 'description', 'thumbnailUrl', 'uploadDate', 'embedUrl']) {
					expect(video[field], `${slug} ${field}`).toBeTruthy();
				}
				expect(video.duration, slug).toMatch(/^PT(\d+H)?(\d+M)?(\d+S)?$/);
				expect(video.uploadDate, slug).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00Z$/);
				expect(existsSync(resolve(dist, new URL(video.thumbnailUrl).pathname.slice(1))), slug).toBe(
					true,
				);
				for (const clip of video.hasPart ?? []) {
					expect(clip['@type']).toBe('Clip');
					expect(clip.endOffset).toBeGreaterThan(clip.startOffset);
					expect(clip.url).toContain(`&t=${clip.startOffset}s`);
					clips++;
				}
			}
			const crumbs = graph.find((node: { '@type': string }) => node['@type'] === 'BreadcrumbList');
			expect(crumbs.itemListElement[1].item).toBe('https://www.joekarlsson.com/talks/');
		}
		expect(clips).toBeGreaterThan(0);
	});

	it('leaves no link to a moved post at its old /blog/ URL', () => {
		const old = new RegExp(`href="/blog/(${MOVED.join('|')})/"`);
		const stubs = new Set(MOVED.map((slug) => `blog/${slug}/index.html`));
		const linking = builtPages.filter((page) => !stubs.has(page) && old.test(readDist(page)));
		expect(linking).toEqual([]);
	});

	it('shows no blank paper scrap on /talks/', () => {
		expect(readDist('talks/index.html')).not.toContain('data-talk-cover="scrap"');
	});

	it('draws /talks/ pink and black with no halftone dots', () => {
		expect(readDist('talks/index.html')).not.toContain('data-halftone="dots"');
	});

	it('links every /talks/ card title that has a recording, an episode or my write-up', () => {
		const html = readDist('talks/index.html');
		const cards = html
			.split('<article')
			.slice(1)
			.map((card) => card.split('</article>')[0]);
		const unlinked = cards.filter(
			(card) =>
				/data-talk-video|Talk page|podcasts\.apple\.com/.test(card) &&
				!/<h3[^>]*>\s*<a /.test(card),
		);
		expect(unlinked).toEqual([]);
		expect(html).toMatch(
			/<h3[^>]*>\s*<a href="https:\/\/podcasts\.apple\.com\/[^"]*end-of-year-wrap-up-2021/,
		);
		// An event's own page is a link under the card, never where its title goes
		expect(html).not.toMatch(/<h3[^>]*>\s*<a href="https:\/\/www\.cloudquery\.io\//);
	});
});

const builtPages = (readdirSync(dist, { recursive: true, encoding: 'utf-8' }) as string[]).filter(
	(file) => file.endsWith('.html'),
);

// Google shows about 60 characters of a title. The content schemas cap seoTitle, but pages
// built from data (/work/ from projects.ts) skipped that check until a crawl found them.
describe('page titles', () => {
	it('every indexable page title fits in 60 characters', () => {
		const decode = (text: string) =>
			text
				.replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
				.replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
				.replace(/&quot;/g, '"')
				.replace(/&apos;/g, "'")
				.replace(/&lt;/g, '<')
				.replace(/&gt;/g, '>')
				.replace(/&amp;/g, '&');
		const tooLong = builtPages.flatMap((page) => {
			const html = readDist(page);
			if (/<meta name="robots" content="[^"]*noindex/.test(html)) return [];
			const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
			return [...title].length > 60 ? [`${page} (${[...title].length}): ${title}`] : [];
		});
		expect(tooLong).toEqual([]);
	});
});

describe('script policy and lazy media', () => {
	// src/integrations/script-csp.mjs must run on every page and come before its first script,
	// or that page silently loses its script policy (a meta CSP only covers what follows it)
	it('every page with a script carries the script policy ahead of its first script', () => {
		const uncovered = builtPages.filter((page) => {
			const html = readDist(page);
			const firstScript = html.search(/<script\b/i);
			if (firstScript === -1) return false;
			const policy = html.indexOf('<meta http-equiv="Content-Security-Policy"');
			return policy === -1 || policy > firstScript;
		});
		expect(uncovered).toEqual([]);
	});

	// A poster attribute downloads at page load even far down a post, competing with the hero;
	// post videos use data-poster plus width and height (in-view-play.ts sets the poster)
	it('no post or issue video downloads its still at load', () => {
		const contentDir = resolve(import.meta.dirname, '..', 'src', 'content');
		const eager = (readdirSync(contentDir, { recursive: true, encoding: 'utf-8' }) as string[])
			.filter((file) => /\.mdx?$/.test(file))
			.filter((file) =>
				/<video\b[^>]*\sposter=/.test(readFileSync(resolve(contentDir, file), 'utf-8')),
			);
		expect(eager).toEqual([]);
	});
});

describe('iframe embeds', () => {
	// Local dev and preview send no CSP, so an iframe whose origin is missing from
	// frame-src looks fine everywhere except production. The deployed CSP lives in
	// the OpenTofu provision template; validate-caddyfile.sh keeps this reference
	// Caddyfile in sync with it.
	const caddyfile = readFileSync(resolve(import.meta.dirname, '..', 'Caddyfile'), 'utf-8');
	const frameSources =
		caddyfile
			.match(/frame-src ([^;"]+)/)?.[1]
			.trim()
			.split(/\s+/) ?? [];

	// Matches an exact origin, or a wildcard like https://*.example.com by scheme and host suffix
	function isAllowedByFrameSrc(origin: string): boolean {
		const { protocol, hostname } = new URL(origin);
		return frameSources.some((source) => {
			const [sourceScheme, sourceHost] = source.split('://');
			if (!sourceHost?.startsWith('*.')) return origin === source;
			return protocol === `${sourceScheme}:` && hostname.endsWith(sourceHost.slice(1));
		});
	}

	it('finds frame-src in the Caddyfile CSP', () => {
		expect(frameSources.length).toBeGreaterThan(0);
	});

	it('every built iframe loads from an origin frame-src allows', () => {
		const blocked: string[] = [];
		for (const page of builtPages) {
			for (const [, src] of readDist(page).matchAll(
				/<iframe\b[^>]*?\s(?:data-desktop-)?src="([^"]+)"/g,
			)) {
				const origin = new URL(src, 'https://www.joekarlsson.com').origin;
				if (!isAllowedByFrameSrc(origin)) blocked.push(`${page}: ${src}`);
			}
		}
		expect(blocked).toEqual([]);
	});

	// Same blind spot for fonts: BaseHead inlines Anton as a data: URL, which production
	// blocks unless font-src allows data:
	it('font-src allows the data: fonts the pages inline', () => {
		expect(readDist('index.html')).toContain('src:url(data:font/woff2');
		expect(caddyfile.match(/font-src ([^;"]+)/)?.[1].split(/\s+/)).toContain('data:');
	});

	// Chromium decodes an inlined @font-face after first layout, so /uses/ first painted in
	// Anton's stand-in and shifted 0.057 when Anton landed (2026-11-23). A preload of the
	// same data: URL makes Chromium wait for it before first paint.
	it('every inlined font is also preloaded', () => {
		const html = readDist('uses/index.html');
		const inlined = [...html.matchAll(/src:url\((data:font\/[^)]+)\)/g)].map(([, url]) => url);
		const preloaded = [
			...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*\bhref="(data:font\/[^"]+)"/g),
		].map(([, url]) => url);
		expect(inlined.length).toBeGreaterThan(0);
		expect(preloaded).toEqual(expect.arrayContaining(inlined));
	});

	// A CSS-hidden iframe still loads, so a game hidden on phones still runs there:
	// the Connect AI × DOOM embed crashed an iPhone that way. Anything but a video
	// player uses data-desktop-src, which src/scripts/load-desktop-embeds.ts turns
	// into src only on wide screens.
	// A light embed checked at phone size opts in with embedOnPhones, which marks it
	// data-phone-ok.
	it('only video and data-phone-ok embeds load on phones; the rest use data-desktop-src', () => {
		const loadsOnPhones: string[] = [];
		for (const page of builtPages) {
			for (const [tag, src] of readDist(page).matchAll(/<iframe\b[^>]*?\ssrc="([^"]+)"[^>]*>/g)) {
				const { hostname } = new URL(src, 'https://www.joekarlsson.com');
				if (!/\sdata-phone-ok\b/.test(tag) && !/(^|\.)youtube(-nocookie)?\.com$/.test(hostname)) {
					loadsOnPhones.push(`${page}: ${src}`);
				}
			}
		}
		expect(loadsOnPhones).toEqual([]);
	});

	// Security audit run-1: a game embed on another origin (GitHub Pages, another org)
	// is sandboxed so a takeover of that origin can't navigate the visitor's tab.
	it('every non-video embed is sandboxed without top navigation', () => {
		const unsandboxed: string[] = [];
		for (const page of builtPages) {
			for (const [tag, src] of readDist(page).matchAll(
				/<iframe\b[^>]*?\s(?:data-desktop-)?src="([^"]+)"[^>]*>/g,
			)) {
				const { hostname } = new URL(src, 'https://www.joekarlsson.com');
				if (/(^|\.)youtube(-nocookie)?\.com$/.test(hostname)) continue;
				const sandbox = tag.match(/\ssandbox="([^"]*)"/)?.[1];
				if (sandbox === undefined || /allow-top-navigation/.test(sandbox)) {
					unsandboxed.push(`${page}: ${src}`);
				}
			}
		}
		expect(unsandboxed).toEqual([]);
	});

	// Screenshots of a site embedded right above them look like a second player, so
	// they show only on phones, where a desktop-only embed doesn't load
	it('a project page with a desktop-only embed shows its screenshots only on phones', () => {
		const html = readDist('work/rose-hobart/index.html');
		expect(html).toMatch(
			/<section[^>]*class="[^"]*\bembed-large:hidden\b[^"]*"[^>]*aria-labelledby="screenshots"/,
		);
		expect(html).not.toContain('href="#screenshots"');
	});
});

describe('in-page anchor links', () => {
	// Renaming a heading changes its slug and silently breaks any #fragment link
	// to it. Lychee runs without fragment checking, so this is the only guard.
	const idsByPage = new Map<string, Set<string>>();
	function idsOn(page: string): Set<string> | undefined {
		if (!idsByPage.has(page)) {
			if (!existsSync(resolve(dist, page))) return undefined;
			idsByPage.set(
				page,
				new Set([...readDist(page).matchAll(/\s(?:id|name)="([^"]+)"/g)].map(([, id]) => id)),
			);
		}
		return idsByPage.get(page);
	}

	it('every internal #fragment link points at an id that exists', () => {
		const broken: string[] = [];
		for (const page of builtPages) {
			for (const [, href] of readDist(page).matchAll(/\shref="([^"]*#[^"]+)"/g)) {
				const url = new URL(href.replace(/&amp;/g, '&'), `https://www.joekarlsson.com/${page}`);
				if (url.origin !== 'https://www.joekarlsson.com') continue;
				const path = url.pathname.replace(/^\/|\/$/g, '');
				const targetPage = path.endsWith('.html')
					? path
					: path
						? `${path}/index.html`
						: 'index.html';
				const fragment = decodeURIComponent(url.hash.slice(1));
				const ids = idsOn(targetPage);
				if (ids && !ids.has(fragment)) broken.push(`${page}: ${href}`);
			}
		}
		expect(broken).toEqual([]);
	});

	it('no FAQ <summary> holds a link (axe nested-interactive)', () => {
		const nested = builtPages.filter((page) =>
			/<summary>(?:(?!<\/summary>).)*<a\s/s.test(readDist(page)),
		);
		expect(nested).toEqual([]);
	});
});

describe('share links', () => {
	const pages = {
		'blog post': 'blog/how-to-get-started-building-a-homelab-server/index.html',
		'project page': 'work/pixelpane/index.html',
		'newsletter issue':
			'newsletter/can-open-knowledge-format-make-claude-code-more-accurate-and-cheaper-i-tested-it/index.html',
	};

	for (const [kind, path] of Object.entries(pages)) {
		describe(kind, () => {
			const html = readDist(path);

			// [network, share endpoint, query parameter that carries the post]
			for (const [network, endpoint, param] of [
				['Hacker+News', 'https://news.ycombinator.com/submitlink', 'u'],
				['Bluesky', 'https://bsky.app/intent/compose', 'text'],
				['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/', 'url'],
				['X', 'https://x.com/intent/post', 'text'],
			]) {
				it(`links to ${network} with a tracked Share Click event`, () => {
					const link = html.match(
						new RegExp(
							`<a href="([^"]+)"[^>]*plausible-event-name=Share\\+Click plausible-event-network=${network.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} `,
						),
					);
					expect(link).toBeTruthy();
					const url = new URL(link![1].replace(/&amp;/g, '&'));
					expect(url.origin + url.pathname).toBe(endpoint);
					expect(url.searchParams.has(param)).toBe(true);
				});
			}
		});
	}

	it('submits a recap newsletter issue as its canonical blog post with the short shareTitle', () => {
		const html = readDist(pages['newsletter issue']);
		const hnUrl = new URL(
			html
				.match(/href="(https:\/\/news\.ycombinator\.com\/submitlink[^"]+)"/)![1]
				.replace(/&amp;/g, '&'),
		);
		expect(hnUrl.searchParams.get('u')).toBe(
			'https://www.joekarlsson.com/blog/claude-md-open-knowledge-format/',
		);
		expect(hnUrl.searchParams.get('t')!.length).toBeLessThanOrEqual(80);
	});
});

// LinkedIn previews don't render WebP, so every share image is a JPEG built under /og/
describe('link preview meta', () => {
	const pages = readdirSync(dist, { recursive: true })
		.filter((f) => typeof f === 'string' && f.endsWith('index.html'))
		.map((f) => f as string);

	const metaContent = (html: string, key: string) =>
		html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];

	it('every og:image is a JPEG that exists in the build', () => {
		const broken = pages.flatMap((page) => {
			const ogImage = metaContent(readDist(page), 'og:image');
			if (!ogImage) return [];
			const path = new URL(ogImage).pathname;
			if (!path.endsWith('.jpg') || !existsSync(resolve(dist, path.slice(1)))) {
				return [`${page}: ${ogImage}`];
			}
			return [];
		});
		expect(broken).toEqual([]);
	});

	it('og:title and twitter:title drop the " | Joe Karlsson" suffix', () => {
		const suffixed = pages.filter((page) => {
			const html = readDist(page);
			return [metaContent(html, 'og:title'), metaContent(html, 'twitter:title')].some((t) =>
				t?.endsWith(' | Joe Karlsson'),
			);
		});
		expect(suffixed).toEqual([]);
	});

	it("a blog post's og:image:alt is its hero image alt text, not its title", () => {
		const post = 'local-voice-ai-home-assistant-gpu';
		const html = readDist(`blog/${post}/index.html`);
		const source = readFileSync(
			resolve(import.meta.dirname, `../src/content/blog/${post}.md`),
			'utf-8',
		);
		const heroAlt = source.match(/^heroAlt: '(.+)'$/m)?.[1];
		const alt = metaContent(html, 'og:image:alt');
		expect(heroAlt).toBeTruthy();
		expect(alt).toBe(heroAlt);
		expect(metaContent(html, 'twitter:image:alt')).toBe(alt);
	});
});

describe('post suggestions', () => {
	it("homepage Writing lists only Joe's own posts, never employer posts", () => {
		const homepage = readDist('index.html');
		const recent = homepage.slice(
			homepage.indexOf('id="writing"'),
			homepage.indexOf('id="most-read"'),
		);
		expect(recent).toContain('href="/blog/');
		expect(recent).not.toContain('Written for');
	});
});

describe('scribbles keep their shape', () => {
	// Only marks that trace a target (underlines, the three lines, boxes) and hover
	// rings may stretch; coils, bursts, tallies and the rest keep their proportions
	// The oval traces a title it circles
	const STRETCHING_VIEWBOXES = ['0 0 600 60', '0 0 600 300', '0 0 900 200', '0 0 400 160'];
	// The zigzag stretches as an underline and keeps its shape in a blog card's corner
	const EITHER_WAY_VIEWBOXES = ['0 0 600 120'];

	it('every self-drawing mark keeps its proportions unless it traces a target', () => {
		const squashable = ['index.html', 'about/index.html', 'blog/index.html'].flatMap((page) =>
			[...readDist(page).matchAll(/<svg class="redraw[^>]*>/g)]
				.map(([tag]) => ({
					viewBox: tag.match(/viewBox="([^"]+)"/)![1],
					fit: tag.match(/preserveAspectRatio="([^"]+)"/)![1],
				}))
				.filter(({ viewBox }) => !EITHER_WAY_VIEWBOXES.includes(viewBox))
				.filter(({ viewBox, fit }) =>
					STRETCHING_VIEWBOXES.includes(viewBox) ? fit !== 'none' : fit !== 'xMidYMid meet',
				)
				.map((mark) => `${page}: ${mark.viewBox} ${mark.fit}`),
		);
		expect(squashable).toEqual([]);
	});

	it('neighbouring cards draw different hover boxes', () => {
		const grid = readDist('work/index.html').split('id="era-2026"')[1];
		// Each card draws its box from a shared definition (#hover-box-N in BaseLayout)
		const boxes = [...grid.matchAll(/<svg class="hover-ring[^]*?<use href="#(hover-box-\d+)"/g)]
			.slice(0, 6)
			.map(([, id]) => id);
		expect(new Set(boxes).size).toBe(6);
	});
});

describe('device and identity meta', () => {
	const homepage = readDist('index.html');

	it('ships /favicon.ico for clients that skip the link tags', () => {
		expect(existsSync(resolve(dist, 'favicon.ico'))).toBe(true);
	});

	it('declares the site dark-only and names the iOS home-screen bookmark', () => {
		expect(homepage).toContain('<meta name="color-scheme" content="only dark">');
		expect(homepage).toContain('<meta name="apple-mobile-web-app-title" content="Joe Karlsson">');
		expect(homepage).toContain('<meta name="format-detection" content="telephone=no">');
	});

	it('links every profile with rel="me", matching the Person sameAs', () => {
		const relMe = [...homepage.matchAll(/<link rel="me" href="([^"]+)"/g)].map((m) => m[1]);
		expect(relMe.length).toBeGreaterThan(0);
		const graph = JSON.parse(
			homepage.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1],
		)['@graph'];
		const person = graph.find((node: { '@type': string }) => node['@type'] === 'Person');
		expect(person.sameAs).toEqual(relMe);
	});

	it('leaves out tags no major browser or platform reads', () => {
		expect(homepage).not.toMatch(/<meta name="title"/);
		expect(homepage).not.toMatch(/<meta name="keywords"/);
		expect(homepage).not.toMatch(/<meta name="twitter:url"/);
	});

	it('tags posts with their section and categories, and /about as a profile', () => {
		const post = readDist('blog/opentofu-proxmox-immutable-homelab/index.html');
		expect(post).toMatch(/<meta property="article:section" content="[^"]+">/);
		expect(post).toMatch(/<meta property="article:tag" content="[^"]+">/);
		const about = readDist('about/index.html');
		expect(about).toContain('<meta property="og:type" content="profile">');
		expect(about).toContain('<meta property="profile:last_name" content="Karlsson">');
	});
});

describe('security.txt', () => {
	const content = readDist('.well-known/security.txt');

	it('has a contact and at least 30 days before it expires (RFC 9116: renew Expires yearly)', () => {
		expect(content).toMatch(/^Contact: https:\/\//m);
		const expires = new Date(content.match(/^Expires: (.+)$/m)![1]);
		const thirtyDaysOut = Date.now() + 30 * 24 * 60 * 60 * 1000;
		expect(expires.getTime()).toBeGreaterThan(thirtyDaysOut);
	});
});

// The launch checklist over every built page, not a sample: content pages break these
// one at a time (a Markdown "# " heading adds a second h1, imported posts bring
// 200-character descriptions, Markdown images arrive without sizes).
describe('every page', () => {
	const pages = builtPages.map((file) => ({ file, html: readDist(file) }));
	const isNoindex = (html: string) => /<meta name="robots" content="noindex/.test(html);
	const indexable = pages.filter(({ html }) => !isNoindex(html));
	// A recap whose canonical points at another page shares that page's title and stays out of the sitemap
	// A canonical on another page here, or on another site (a crosspost's original)
	const canonicalElsewhere = (file: string, html: string) => {
		const href = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
		return (
			href !== undefined &&
			href !== `https://www.joekarlsson.com/${file.replace(/index\.html$/, '')}`
		);
	};

	it('serves /resume-pdf/ without an email address (the PDF script prints it in)', () => {
		const resume = pages.find(({ file }) => file === 'resume-pdf/index.html');
		expect(resume?.html).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
	});

	it('locks out Dark Reader and names the author', () => {
		const missing = pages
			.filter(({ file }) => file !== 'resume-pdf/index.html')
			.filter(
				({ html }) =>
					!html.includes('<meta name="darkreader-lock">') ||
					!html.includes('<meta name="author" content="Joe Karlsson">'),
			)
			.map(({ file }) => file);
		expect(missing).toEqual([]);
	});

	// Bing Webmaster Tools flagged descriptions of up to 97 characters as too short (2026-12-02).
	// A film review's description is its one-line review, and a page canonical elsewhere isn't
	// the one indexed, so both may be shorter.
	it('keeps indexable descriptions between 100 and 160 characters', () => {
		const outOfRange = indexable
			.map(({ file, html }) => {
				const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
				const length = description.replace(/&(#\d+|\w+);/g, 'x').length;
				const mayBeShort = /^reviews\/./.test(file) || canonicalElsewhere(file, html);
				return { file, length, mayBeShort };
			})
			.filter(({ length, mayBeShort }) => length > 160 || (length < 100 && !mayBeShort));
		expect(outOfRange).toEqual([]);
	});

	it('gives every indexable page its own title', () => {
		const byTitle = new Map<string, string[]>();
		for (const { file, html } of indexable) {
			if (canonicalElsewhere(file, html)) continue;
			const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
			byTitle.set(title, [...(byTitle.get(title) ?? []), file]);
		}
		expect([...byTitle].filter(([, files]) => files.length > 1)).toEqual([]);
	});

	it('has exactly one h1', () => {
		const wrong = pages
			.map(({ file, html }) => ({ file, h1s: (html.match(/<h1[\s>]/g) ?? []).length }))
			.filter(({ h1s }) => h1s !== 1);
		expect(wrong).toEqual([]);
	});

	// A clip is sized from its -poster.webp (rehype-gif-video); one without a poster
	// ships at 300x150 and shoves the text under it as it plays in (scripts/make-video-posters.mjs).
	// Card clips aren't checked: their card's CSS frame sizes them. Quoted values can hold ">".
	it('sizes every image and clip in a post body', () => {
		const unsized = pages.flatMap(({ file, html }) =>
			[
				...(html.match(/<div class="prose[\s\S]*?<\/article>/)?.[0] ?? '').matchAll(
					/<img\b(?:[^>"]|"[^"]*")*>|<video\b(?:[^>"]|"[^"]*")*class="[^"]*\bgif-video\b[^"]*"(?:[^>"]|"[^"]*")*>/g,
				),
			]
				.map((m) => m[0])
				.filter((img) => !/\bwidth=/.test(img) || !/\bheight=/.test(img))
				.map((img) => `${file}: ${img.slice(0, 100)}`),
		);
		expect(unsized).toEqual([]);
	});

	it('lists exactly the indexable pages in the sitemap', () => {
		const listed = new Set(
			readdirSync(dist)
				.filter((f) => /^sitemap-\d+\.xml$/.test(f))
				.flatMap((f) => [
					...readDist(f).matchAll(/<loc>https:\/\/www\.joekarlsson\.com\/([^<]*)<\/loc>/g),
				])
				.map((m) => `${m[1]}index.html`),
		);
		const missing = indexable
			.filter(({ file, html }) => file !== '404.html' && !canonicalElsewhere(file, html))
			.filter(({ file }) => !listed.has(file))
			.map(({ file }) => file);
		const unindexed = pages
			.filter(
				({ file, html }) => listed.has(file) && (isNoindex(html) || canonicalElsewhere(file, html)),
			)
			.map(({ file }) => file);
		expect({ missing, unindexed }).toEqual({ missing: [], unindexed: [] });
	});
});

describe('performance guards', () => {
	it('blog post heroes reserve their real size, so the title never jumps when they load', async () => {
		const posts = readdirSync(resolve(dist, 'blog'), { withFileTypes: true })
			.filter((entry) => entry.isDirectory())
			.map((entry) => `blog/${entry.name}/index.html`)
			.filter((page) => existsSync(resolve(dist, page)));
		const wrong: string[] = [];
		for (const page of posts) {
			const article = readDist(page).split('<article')[1] ?? '';
			// \s before src: the hero's srcset comes first and must not match
			const hero = article.match(
				/<img\b[^>]*?\ssrc="(\/images\/[^"]+)"[^>]*width="(\d+)" height="(\d+)"/,
			);
			if (!hero) continue;
			const [, src, width, height] = hero;
			const real = await sharp(resolve(dist, src.slice(1))).metadata();
			if (Number(width) !== real.width || Number(height) !== real.height) {
				wrong.push(`${page}: ${width}x${height}, file is ${real.width}x${real.height}`);
			}
		}
		expect(wrong).toEqual([]);
	});

	it('hover rings draw a shared path instead of carrying their own copy', () => {
		const html = readDist('uses/index.html');
		const rings = [...html.matchAll(/<svg class="hover-ring[^]*?<\/svg>/g)].map(([svg]) => svg);
		expect(rings.length).toBeGreaterThan(10);
		const inline = rings.filter((svg) => svg.includes('<path'));
		expect(inline).toEqual([]);
		for (const [, id] of html.matchAll(/<use href="#(hover-ring-\d+)"/g)) {
			expect(html).toContain(`id="${id}"`);
		}
	});

	// Astro caches rendered markdown without tracking the inlined SVG files, so a stale
	// cache can ship diagrams the source no longer has (see tests/svg-filter-area.ts)
	it('diagrams inlined in built posts keep their filters small enough for iPhone Safari', () => {
		const tooMuch: string[] = [];
		let figures = 0;
		for (const page of builtPages.filter((p) => /^(blog|newsletter)\//.test(p))) {
			for (const [svg] of readDist(page).matchAll(/<svg\b[^>]*viewBox="0 0 [^"]+"[^]*?<\/svg>/g)) {
				if (!svg.includes('-crayon')) continue;
				figures++;
				const ratio = filteredAreaRatio(svg);
				if (ratio > MAX_FILTERED_AREA_PER_FIGURE) tooMuch.push(`${page}: ${ratio.toFixed(1)}x`);
			}
		}
		expect(figures).toBeGreaterThan(100);
		expect(tooMuch).toEqual([]);
	});

	// What a phone pays for on one page: each data-halftone image or clip is filtered and
	// blended with pink (until 2026-11-22, a live WebGL canvas copy), autoplaying clips
	// decode at once, and every filtered or boiling SVG element keeps an offscreen buffer
	// that redraws each frame. Posts that blew past this
	// (2026-11-07) ran iPhone Safari out of memory and reloaded forever. Limits sit about
	// 1.5x above the heaviest page at the time, so a page that suddenly doubles fails here
	// before it crashes a phone. Raise one only after loading that page on an iPhone.
	const PHONE_BUDGET = {
		'live pink images and clips': 100, // blog index: 65
		// Joe raised it from 25 on 2026-12-16 when Art Projector's card took /work to 26
		'autoplaying clips': 30, // /work: 26
		'filtered SVG elements': 250, // the AI gateway post: 169 (desktop and phone diagrams)
		'boiling SVG elements': 250, // the linked lists post: 161
		// Clips that play on a phone (data-phone-still ones show their poster there), all
		// downloaded once the reader scrolls through. The IoT talk was 14 MB before its re-encode.
		'MB of clips playing on a phone': 10, // the React performance talk: 6.6
	};
	it('no page goes over the phone budget', () => {
		const over: string[] = [];
		for (const page of builtPages) {
			const html = readDist(page);
			const cost = {
				'live pink images and clips':
					html.match(/<(?:img|video)\b[^>]*data-halftone/g)?.length ?? 0,
				'autoplaying clips':
					html.match(/<video\b[^>]*(?:\sautoplay|data-autoplay-in-view)/g)?.length ?? 0,
				'filtered SVG elements': withoutStillCopies(html).match(/filter="url\(/g)?.length ?? 0,
				'boiling SVG elements':
					html.match(/class="[^"]*\b(?:d-flow|d-callout|d-paper|redraw|redraw-strokes)\b/g)
						?.length ?? 0,
				'MB of clips playing on a phone':
					[
						...new Set(
							(html.match(/<video\b[^>]*>/g) ?? [])
								.filter(
									(tag) =>
										/\sautoplay|data-autoplay-in-view/.test(tag) &&
										!tag.includes('data-phone-still'),
								)
								.map((tag) => tag.match(/\ssrc="\/([^"]+)"/)?.[1]),
						),
					]
						.filter((src) => src !== undefined)
						.reduce((bytes, src) => bytes + statSync(resolve(dist, src)).size, 0) /
					2 ** 20,
			};
			for (const [what, count] of Object.entries(cost)) {
				const limit = PHONE_BUDGET[what as keyof typeof PHONE_BUDGET];
				if (count > limit) over.push(`${page}: ${count} ${what} (limit ${limit})`);
			}
		}
		expect(over).toEqual([]);
	});

	// iPhone Safari never repaints when an element switches to a different filter, so a
	// CSS animation that swaps filter: url(#a) for url(#b) froze every wobble on the
	// phone. Wobbles animate the noise inside one filter instead (BaseLayout).
	it('no animation swaps between SVG filters, and the boil and warble filters animate themselves', () => {
		const css = siteCss();
		const keyframes = [
			...css.matchAll(/@keyframes\s*([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g),
		];
		expect(keyframes.length).toBeGreaterThan(5);
		const swapping = keyframes
			.filter(([, , body]) => /filter:\s*url\(/.test(body))
			.map(([, name]) => name);
		expect(swapping).toEqual([]);
		const home = readDist('index.html');
		for (const id of ['boil', 'warble']) {
			expect(home, id).toMatch(
				new RegExp(
					`<filter id="${id}"[^>]*>\\s*<feTurbulence[^>]*>\\s*<animate attributeName="seed"`,
				),
			);
		}
	});

	// The minifier folded `animation` plus `animation-timeline` into one shorthand with the
	// timeline inside, which browsers drop, so the homepage line never drew as you scrolled
	it("the homepage line's scroll-driven draw survives minifying", () => {
		const css = siteCss();
		const rule = css.match(/\.margin-thread path\{([^}]*)\}/)?.[1];
		expect(rule).toContain('animation-timeline:scroll(root)');
		expect(rule).not.toMatch(/animation:[^;]*scroll\(/);
	});

	// Cards load the .400w/.800w copies, and sharp reads only an animated WebP's first
	// frame unless told otherwise, which froze the boiling diagram thumbnail
	it('resized copies of an animated thumbnail stay animated', () => {
		const hero = 'images/blog/from-sql-to-nosql-a-gentle-introduction-for-devs';
		const animated = readdirSync(resolve(dist, hero)).filter((file) =>
			/^thumb-[0-9a-f]{8}\.(400w|800w)\.webp$/.test(file),
		);
		expect(animated.length).toBe(2);
		for (const file of animated) {
			// An animated WebP carries an ANIM chunk in its RIFF header
			expect(
				readFileSync(resolve(dist, hero, file))
					.subarray(0, 64)
					.includes('ANIM'),
				file,
			).toBe(true);
		}
	});

	it('project screenshots and gallery stills keep their own colors', () => {
		for (const page of ['work/followspot/index.html']) {
			const html = readDist(page);
			const stills = [...html.matchAll(/<img[^>]*src="(\/images\/[^"]+)"[^>]*>/g)].filter(
				([, src]) => /column-(wide|narrow)/.test(src),
			);
			expect(stills.length, page).toBeGreaterThan(0);
			for (const [tag, src] of stills) expect(tag, src).not.toContain('data-halftone');
		}
	});

	it('every homepage clip gets the live pink treatment', () => {
		const clips = [...readDist('index.html').matchAll(/<video[^>]*>/g)];
		expect(clips.length).toBeGreaterThanOrEqual(9);
		for (const [tag] of clips) expect(tag).toMatch(/data-halftone="flat"/);
	});

	it("a project's light poster is what its video waits on, and its share image stays full size", () => {
		const featured = readDist('work/index.html');
		expect(featured).toContain('poster="/images/projects/connect-ai-doom-poster.webp"');
		const page = readDist('work/connect-ai-doom/index.html');
		// The header shows its still as a picture under the clip (Masthead), not as a poster
		expect(page).toContain('src="/images/projects/connect-ai-doom-poster.webp"');
		expect(page).toContain('data-halftone-still="/images/projects/connect-ai-doom-poster.webp"');
		expect(page).toContain('og/images/projects/connect-ai-doom.jpg');
	});
});

// Security audit run-1: imported and third-party text reached built pages as live
// HTML. Whatever the source, a built page never carries a script link or a JSON
// data block that could close its own <script> element.
describe('no injected script in built pages', () => {
	const pages = builtPages.map((file) => ({ file, html: readDist(file) }));

	it('has no javascript: or data: links', () => {
		const hits = pages.flatMap(({ file, html }) =>
			[
				...html.matchAll(
					/\s(?:href|src|action|formaction)\s*=\s*["']?\s*(?:javascript|data:text\/html|vbscript):/gi,
				),
			].map((m) => `${file}: ${html.slice(m.index, m.index + 60)}`),
		);
		expect(hits).toEqual([]);
	});

	it('every JSON <script> block parses and holds no raw <', () => {
		const bad: string[] = [];
		for (const { file, html } of pages) {
			for (const [, type, body] of html.matchAll(
				/<script\b[^>]*type="(application\/(?:ld\+)?json)"[^>]*>([\s\S]*?)<\/script>/g,
			)) {
				try {
					JSON.parse(body);
				} catch {
					bad.push(`${file}: ${type} does not parse`);
				}
				if (body.includes('<')) bad.push(`${file}: ${type} holds a raw <`);
			}
		}
		expect(bad).toEqual([]);
	});
});

// Security audit run-1: the CSP keeps the directives that block a base-tag swap,
// plugins, off-site form posts and framing, and every built form posts where
// form-action allows. The empty-UA 403 is never cached at the edge.
describe('Caddyfile security headers', () => {
	const caddyfile = readFileSync(resolve(import.meta.dirname, '..', 'Caddyfile'), 'utf-8');
	const csp = caddyfile.match(/Content-Security-Policy "([^"]+)"/)?.[1] ?? '';
	const directive = (name: string) =>
		csp
			.split(';')
			.map((d) => d.trim().split(/\s+/))
			.find(([key]) => key === name)
			?.slice(1) ?? [];

	it('locks down base-uri, object-src and framing', () => {
		expect(directive('base-uri')).toEqual(["'none'"]);
		expect(directive('object-src')).toEqual(["'none'"]);
		expect(directive('frame-ancestors')).toEqual(["'none'"]);
	});

	it('every built form posts to an origin form-action allows', () => {
		const allowed = directive('form-action');
		expect(allowed.length).toBeGreaterThan(0);
		const blocked: string[] = [];
		for (const page of builtPages) {
			for (const [, action] of readDist(page).matchAll(/<form\b[^>]*\saction="([^"]+)"/g)) {
				const origin = new URL(action, 'https://www.joekarlsson.com').origin;
				const ok =
					allowed.includes(origin) ||
					(origin === 'https://www.joekarlsson.com' && allowed.includes("'self'"));
				if (!ok) blocked.push(`${page}: ${action}`);
			}
		}
		expect(blocked).toEqual([]);
	});

	it('never lets the edge cache the empty-User-Agent 403', () => {
		expect(caddyfile).toMatch(
			/header @empty_ua Cache-Control "no-store"\s*\n\s*respond @empty_ua 403/,
		);
	});
});

describe('newsletter signup forms', () => {
	// NewsletterSignup.astro's script solves listmonk's bot check into this input; a form
	// without it (the mid-post strip until 2026-12-18) threw on submit and never posted
	it('every form, mid-post strip included, has the altcha input', () => {
		const lacking: string[] = [];
		let forms = 0;
		let strips = 0;
		for (const page of builtPages) {
			for (const [form] of readDist(page).matchAll(
				/<form\b[^>]*class="newsletter-signup[^]*?<\/form>/g,
			)) {
				forms++;
				if (form.includes('data-location="post-middle"')) strips++;
				if (!/<input[^>]*name="altcha"/.test(form)) lacking.push(page);
			}
		}
		expect(strips).toBeGreaterThan(0);
		expect(forms).toBeGreaterThan(strips);
		expect(lacking).toEqual([]);
	});
});

describe('end-of-post newsletter ask', () => {
	it("asks for the post's own follow-up when the post names one (newsletterAsk)", () => {
		const html = readDist('blog/breaking-up-with-claude-code/index.html');
		expect(html).toMatch(/id="post-newsletter-heading"[^>]*>\s*Get the follow-up\s*</);
		expect(html).toContain('If I write up the next round of tests');
	});

	it('says what you get and how often on a post without one (round 3)', () => {
		const html = readDist('blog/best-home-assistant-automations/index.html');
		expect(html).toMatch(/id="post-newsletter-heading"[^>]*>\s*Get the next post by email\s*</);
		expect(html).toContain('Every week or two');
		expect(html).not.toContain('when I have something to');
	});

	it('keeps the film-reader line on a review', () => {
		const html = readDist('reviews/the-little-hours/index.html');
		expect(html).toMatch(/id="post-newsletter-heading"[^>]*>\s*Works on My Machine\s*</);
		expect(html).toContain('If you read this far for a movie review');
	});
});

// Joe, on the redesign: "I don't want to lose those" (DECISIONS.md 2026-12-28)
describe('/featured/ keeps every entry', () => {
	const linksIn = (html: string) =>
		new Set(
			[...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => href.replace(/&(amp|#38);/g, '&')),
		);
	const html = readDist('featured/index.html');

	it('links every paper and every mention', () => {
		const links = linksIn(html);
		const missing = [...papers, ...coverage].filter(({ url }) => !links.has(url));
		expect(missing.map(({ url }) => url)).toEqual([]);
	});

	it('never folds a paper behind a button', () => {
		const folds = [...html.matchAll(/<details[^>]*data-fold[\s\S]*?<\/details>/g)].join('');
		const folded = linksIn(folds);
		expect(folded.size).toBeGreaterThan(0);
		expect(papers.filter(({ url }) => folded.has(url))).toEqual([]);
	});
});

describe('/blog/ on a phone', () => {
	const html = readDist('blog/index.html');

	// It once opened on the first post's still under another post's title
	it('Pick one for me has no build-stamped still to put back over the post it picks', () => {
		const image = html.match(/<img\b[^>]*data-random-image[^>]*>/)?.[0];
		expect(image).toBeDefined();
		expect(image).not.toContain('data-still');
	});

	it("doesn't preload the full header picture that phones skip", () => {
		const preload = html.match(/<link rel="preload" as="image"[^>]*>/)?.[0];
		expect(preload).toContain('imagesizes="(min-width: 768px) 50vw, 1px"');
	});
});
