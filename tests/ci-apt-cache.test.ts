import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Ubuntu's mirror stalled CI's package installs for 13 minutes (2026-12-02) and again
// (2026-12-03), holding every deploy behind them. CI installs from GitHub's cache instead.
const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
const action = readFileSync('.github/actions/apt-install-cached/action.yml', 'utf8');

describe('CI package installs', () => {
	it('go through the cached install, never apt-get in a job', () => {
		expect(workflow).not.toMatch(/apt-get/);
		expect(workflow).toContain('uses: $/.github/actions/apt-install-cached');
	});

	// The runner image's own lists name versions the mirror drops, so the .debs alone
	// never installed offline: the lists are cached with them
	it('install offline from cached lists and packages on a hit', () => {
		expect(action).toMatch(
			/cp -a "\$lists\/\." \/var\/lib\/apt\/lists\/\n\s*apt_install --no-download/,
		);
		expect(action).toContain('Dir::Cache::Archives="$archives"');
	});

	it("leave Playwright's own apt run out", () => {
		expect(workflow).not.toMatch(/playwright install[^\n]*--with-deps/);
	});
});
