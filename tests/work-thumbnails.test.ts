import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import plan from '../scripts/work-thumbnail-plan.json';

const LOOKS = ['flat', 'taped'];
// The libraries in docs/public-domain-sources.md: a photo's credit is its item page on one of them
const PUBLIC_DOMAIN_LIBRARIES = [
	'commons.wikimedia.org',
	'europeana.eu',
	'archive.org',
	'loc.gov',
	'si.edu',
	'rijksmuseum.nl',
	'metmuseum.org',
	'digitalcollections.nypl.org',
	'images.nasa.gov',
	'nga.gov',
	'artic.edu',
	'clevelandart.org',
	'open.smk.dk',
	'parismuseescollections.paris.fr',
	'getty.edu',
	'catalog.archives.gov',
	'nationaalarchief.nl',
];
const isLibraryCredit = (credit = '') => {
	try {
		const { protocol, hostname } = new URL(credit);
		return (
			protocol === 'https:' &&
			PUBLIC_DOMAIN_LIBRARIES.some((host) => hostname === host || hostname.endsWith(`.${host}`))
		);
	} catch {
		return false;
	}
};
interface PlanEntry {
	look: string;
	alt?: string;
	picture: { photo?: string; credit?: string; image?: string; video?: string };
}
const entries = Object.entries(plan) as [string, PlanEntry][];

describe('work-post thumbnails (scripts/work-thumbnail-plan.json)', () => {
	it('takes a credit only from a public-domain library host over https', () => {
		expect(isLibraryCredit('https://www.loc.gov/item/2016871912/')).toBe(true);
		expect(isLibraryCredit('https://commons.wikimedia.org/wiki/File:X.jpg')).toBe(true);
		expect(isLibraryCredit('https://loc.gov.example.com/item/1')).toBe(false);
		expect(isLibraryCredit('https://notloc.gov/item/1')).toBe(false);
		expect(isLibraryCredit('http://www.loc.gov/item/1')).toBe(false);
		expect(isLibraryCredit('not a url')).toBe(false);
	});

	it('every planned post exists and points its heroImage at its drawn thumbnail', () => {
		const problems = entries.flatMap(([slug]) => {
			const post = ['blog', 'talks']
				.map((dir) => join('src/content', dir, `${slug}.md`))
				.find((file) => existsSync(file));
			if (!post) return [`${slug}: no post`];
			const hero = readFileSync(post, 'utf8').match(/^heroImage:\s*['"]?([^'"\n]+)/m)?.[1] ?? '';
			if (!new RegExp(`^/images/blog/${slug}/thumb-[0-9a-f]{8}\\.webp$`).test(hero))
				return [`${slug}: heroImage is ${hero}, not its drawn thumbnail`];
			return existsSync(join('public', hero))
				? []
				: [`${slug}: run npm run thumbnails:work -- ${slug}`];
		});
		expect(problems).toEqual([]);
	});

	it('every entry has a known look, alt text, and a credited public-domain photo or a picture from the post', () => {
		const problems = entries.flatMap(([slug, e]) => {
			const out: string[] = [];
			if (!LOOKS.includes(e.look)) out.push(`${slug}: look ${e.look}`);
			if (!e.alt) out.push(`${slug}: no alt`);
			const { photo, credit, image, video } = e.picture;
			if (photo && !isLibraryCredit(credit))
				out.push(`${slug}: photo credit ${credit} isn't a public-domain library's page`);
			const local = image ?? video;
			if (local && !existsSync(join('public', local))) out.push(`${slug}: ${local} is missing`);
			if (!photo && !local) out.push(`${slug}: no picture`);
			return out;
		});
		expect(problems).toEqual([]);
	});
});
