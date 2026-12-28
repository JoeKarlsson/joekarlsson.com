import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
	BUILT_ON_GROUPS,
	COVERAGE_GROUPS,
	LEAD_STORY,
	SHARE_CARD,
	coverage,
	papers,
	leadPapers,
	morePapers,
	studentPapers,
} from '../src/data/coverage';

describe('coverage.ts', () => {
	it('highlights a part of each paper’s reference line', () => {
		for (const paper of papers) expect(paper.reference, paper.title).toContain(paper.highlight);
	});

	it('lists each link once', () => {
		const urls = [...papers, ...coverage].map((entry) => entry.url);
		expect(new Set(urls).size).toBe(urls.length);
	});

	// DECISIONS.md 2026-11-21: Written about never repeats As seen on, whose podcasts and
	// appearances are written straight into about.astro, while Written about reads this file
	it('repeats nothing from About’s As seen on', () => {
		const about = readFileSync('src/pages/about.astro', 'utf8');
		for (const { url } of [LEAD_STORY, ...papers, ...coverage])
			expect(about, url).not.toContain(url);
	});

	// /featured/ renders only the kinds in these groups; any other kind's entries never show
	it('puts every entry in a group /featured/ shows', () => {
		const shown = new Set([...BUILT_ON_GROUPS, ...COVERAGE_GROUPS].map((group) => group.kind));
		for (const entry of coverage) expect(shown, entry.url).toContain(entry.kind);
	});

	it('puts every paper in one of /featured/’s three lists, the two long ones newest first', () => {
		const shown = [...leadPapers, ...morePapers, ...studentPapers];
		expect(shown).toHaveLength(papers.length);
		expect(new Set(shown)).toEqual(new Set(papers));
		for (const list of [morePapers, studentPapers]) {
			const years = list.map((paper) => paper.year);
			expect(years).toEqual(years.toSorted((a, b) => b - a));
		}
	});

	it('lists every thesis with the student papers', () => {
		for (const { venue, student } of papers)
			if (/thesis/i.test(venue)) expect(student, venue).toBe(true);
	});

	it('has the lead story’s picture and the share card', () => {
		expect(existsSync(`public${LEAD_STORY.image}`)).toBe(true);
		expect(existsSync(`public${SHARE_CARD}`), 'run npm run featured:card').toBe(true);
	});
});
