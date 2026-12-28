import { describe, expect, it } from 'vitest';
import { buildReachableScripts, changeKind } from '../scripts/change-kind.mjs';

const reachable = buildReachableScripts();

describe('change-kind', () => {
	it('finds the scripts the site imports, and not the ones it does not', () => {
		// ReviewPoster.astro imports update-reviews.mjs; RecentFilms.astro imports now-feed-parsing.mjs
		expect(reachable).toContain('scripts/update-reviews.mjs');
		expect(reachable).toContain('scripts/now-feed-parsing.mjs');
		// deploy.sh runs it into the build copy (npm run update:now)
		expect(reachable).toContain('scripts/update-now-feed.mjs');
		expect(reachable).not.toContain('scripts/prepush.sh');
		expect(reachable).not.toContain('scripts/wait-for-ci.sh');
	});

	it('calls CI, tests, docs and unimported scripts tooling', () => {
		expect(
			changeKind(
				[
					'.github/workflows/ci.yml',
					'tests/a.test.ts',
					'CLAUDE.md',
					'deploy.sh',
					'scripts/wait-for-ci.sh',
				],
				reachable,
			),
		).toEqual({ kind: 'tooling' });
		expect(changeKind([], reachable)).toEqual({ kind: 'tooling' });
	});

	it('calls posts, data and media content, even alongside tooling', () => {
		expect(
			changeKind(['src/content/reviews/x.md', 'public/images/x/a.webp', 'DECISIONS.md'], reachable),
		).toEqual({ kind: 'content' });
		expect(changeKind(['src/data/projects.ts'], reachable)).toEqual({ kind: 'content' });
	});

	it('calls anything else code, including a script the build imports', () => {
		expect(changeKind(['src/content/blog/x.md', 'src/components/A.astro'], reachable)).toEqual({
			kind: 'code',
			because: 'src/components/A.astro',
		});
		expect(changeKind(['scripts/update-reviews.mjs'], reachable).kind).toBe('code');
		expect(changeKind(['package-lock.json'], reachable).kind).toBe('code');
		// Not on either list, so the full run
		expect(changeKind(['brand/source/Anton-Regular.ttf'], reachable).kind).toBe('code');
		expect(changeKind(['public/robots.txt'], reachable).kind).toBe('code');
	});
});
