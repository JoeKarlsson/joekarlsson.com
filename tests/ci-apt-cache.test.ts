import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Ubuntu's mirror stalled CI's package installs for 13 minutes (2026-12-02) and again
// (2026-12-03), holding every deploy behind them. CI installs from GitHub's cache instead.
const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');

describe('CI package installs', () => {
	it('install from the apt cache, never straight from the mirror', () => {
		const installs = workflow.match(/apt-get install[^\n]*/g) ?? [];
		expect(installs.length).toBeGreaterThan(0);
		for (const install of installs) expect(install).toContain('Dir::Cache::Archives');
	});

	it("leave Playwright's own apt run out", () => {
		expect(workflow).not.toMatch(/playwright install[^\n]*--with-deps/);
	});
});
