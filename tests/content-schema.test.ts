import { readFileSync, readdirSync, statSync } from 'fs';
import { resolve, basename } from 'path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const blogDir = resolve(import.meta.dirname, '..', 'src', 'content', 'blog');

function getBlogFiles(): string[] {
	return readdirSync(blogDir, { recursive: true })
		.filter((f) => typeof f === 'string' && f.endsWith('.md'))
		.map((f) => resolve(blogDir, f as string));
}

function extractFrontmatter(content: string): Record<string, string> {
	const match = content.match(/^---\n([\s\S]*?)\n---/);
	if (!match) return {};
	const fm: Record<string, string> = {};
	for (const line of match[1].split('\n')) {
		const colonIdx = line.indexOf(':');
		if (colonIdx > 0) {
			fm[line.slice(0, colonIdx).trim()] = line.slice(colonIdx + 1).trim();
		}
	}
	return fm;
}

describe('blog post frontmatter', () => {
	const files = getBlogFiles();

	it('has blog posts', () => {
		expect(files.length).toBeGreaterThan(0);
	});

	for (const file of files) {
		const name = basename(file);
		const content = readFileSync(file, 'utf-8');
		const fm = extractFrontmatter(content);

		describe(name, () => {
			it('has title', () => {
				expect(fm.title).toBeDefined();
				expect(fm.title.replace(/['"]/g, '').length).toBeGreaterThan(0);
			});

			it('has date', () => {
				expect(fm.date).toBeDefined();
			});

			it('has slug', () => {
				expect(fm.slug).toBeDefined();
				const slug = fm.slug.replace(/['"]/g, '');
				expect(slug.length).toBeGreaterThan(0);
				expect(slug).toMatch(/^[a-z0-9-]+$/);
			});

			it('heroImage file is non-empty if it exists', () => {
				const heroImage = fm.heroImage?.replace(/['"]/g, '');
				if (!heroImage || heroImage.startsWith('http')) return;
				const imagePath = resolve(import.meta.dirname, '..', 'public', heroImage);
				const stat = statSync(imagePath, { throwIfNoEntry: false });
				if (!stat) return; // missing files are caught by validate-images.sh
				expect(stat.size, `heroImage is empty (0 bytes): ${heroImage}`).toBeGreaterThan(0);
			});

			it('gives a heroVideo its heroImage', () => {
				// The video's poster, the blog card and og:image all come from heroImage; without
				// one the card falls back to the default image and the header is an empty box
				// wherever the clip doesn't autoplay (roku-ambient-projector, 2026-12-16)
				if (!fm.heroVideo) return;
				expect(fm.heroImage, 'heroVideo needs a heroImage (its still)').toBeDefined();
			});

			it('dates its update banner', () => {
				// BlogPost.astro shows updateNote as "Updated <updatedDate>: ...", so a note
				// without a date would never render
				if (!fm.updateNote) return;
				expect(fm.updatedDate, 'updateNote needs an updatedDate').toBeDefined();
			});

			it('dates its corrections no later than updatedDate', () => {
				// A fix newer than updatedDate would leave dateModified (and feeds) stale
				const { corrections, updatedDate } =
					parse(content.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {};
				if (!corrections) return;
				expect(updatedDate, 'corrections need an updatedDate').toBeDefined();
				for (const { date } of corrections)
					expect(
						new Date(date).valueOf(),
						`correction ${date} is after updatedDate`,
					).toBeLessThanOrEqual(new Date(updatedDate).valueOf());
			});

			it('has description', () => {
				const desc = fm.description?.replace(/['"]/g, '') || '';
				if (desc.length > 0) {
					expect(desc.length).toBeLessThan(320);
				}
			});

			it('does not repeat a frontmatter tldr as a body blockquote', () => {
				if (!fm.tldr) return;
				// BlogPost.astro renders frontmatter tldr as its own box, so a body
				// "> **TL;DR:**" blockquote shows the summary twice.
				const body = content.replace(/^---\n[\s\S]*?\n---/, '');
				expect(
					body,
					'remove the body TL;DR blockquote; frontmatter tldr is rendered by the layout',
				).not.toMatch(/^>\s*\*\*TL;DR/im);
			});

			it('does not open the body with the hero image again', () => {
				if (!fm.heroImage) return;
				// The layout already shows the hero; a body copy right under it shows it
				// twice and, being lazy-loaded, becomes a late-loading LCP image.
				const hero = fm.heroImage.replace(/['"]/g, '');
				const firstLine = content
					.replace(/^---\n[\s\S]*?\n---/, '')
					.split('\n')
					.find((line) => line.trim() !== '');
				expect(firstLine ?? '', 'remove the body copy of the hero image').not.toContain(
					`](${hero})`,
				);
			});
		});
	}
});

// Share links submit shareTitle (or the title) to Hacker News, which cuts titles at 80 characters
describe('share titles fit Hacker News', () => {
	const SHARE_TITLE_MAX = 80;
	// Matches SEO_TITLE_MAX in src/content.config.ts
	const SEO_TITLE_MAX = 45;
	const contentDir = resolve(import.meta.dirname, '..', 'src', 'content');
	const unquote = (value: string) =>
		value
			.replace(/^(['"])(.*)\1$/, '$2')
			.replace(/\\"/g, '"')
			.replace(/''/g, "'");

	for (const collection of ['blog', 'newsletter']) {
		const dir = resolve(contentDir, collection);
		const files = readdirSync(dir, { recursive: true })
			.filter((f) => typeof f === 'string' && /\.mdx?$/.test(f))
			.map((f) => resolve(dir, f as string));

		it(`${collection}: every share title is at most ${SHARE_TITLE_MAX} characters`, () => {
			const tooLong = files
				.map((file) => {
					const fm = extractFrontmatter(readFileSync(file, 'utf-8'));
					return { file: basename(file), shareTitle: unquote(fm.shareTitle || fm.title || '') };
				})
				.filter(({ shareTitle }) => shareTitle.length > SHARE_TITLE_MAX)
				.map(({ file, shareTitle }) => `${file} (${shareTitle.length}): add a shorter shareTitle`);
			expect(tooLong).toEqual([]);
		});

		// "<title> | Joe Karlsson" stays within the ~60 characters Google shows
		it(`${collection}: every tab title is at most ${SEO_TITLE_MAX} characters`, () => {
			const tooLong = files
				.map((file) => {
					const fm = extractFrontmatter(readFileSync(file, 'utf-8'));
					return { file: basename(file), seoTitle: unquote(fm.seoTitle || fm.title || '') };
				})
				.filter(({ seoTitle }) => [...seoTitle].length > SEO_TITLE_MAX)
				.map(({ file, seoTitle }) => `${file} (${seoTitle.length}): add a shorter seoTitle`);
			expect(tooLong).toEqual([]);
		});
	}
});
