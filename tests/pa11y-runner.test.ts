import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';

// CI's accessibility job trusts this script's exit code, so a page with issues, a page that can't
// load and an empty page list must each fail it
const checkPage = vi.hoisted(() => vi.fn());
vi.mock('pa11y', () => ({ default: checkPage }));

const originalArgument = process.argv[2];

async function runWithPages(urls: string[]) {
	const folder = mkdtempSync(join(tmpdir(), 'pa11y-runner-'));
	onTestFinished(() => rmSync(folder, { recursive: true }));
	const config = join(folder, 'config.json');
	writeFileSync(config, JSON.stringify({ defaults: { runners: ['axe'] }, urls }));
	process.argv[2] = config;
	vi.resetModules();
	await import('../scripts/ci/pa11y.mjs');
	return process.exitCode;
}

describe('accessibility runner', () => {
	beforeEach(() => {
		process.exitCode = undefined;
		vi.spyOn(console, 'log').mockImplementation(() => {});
		checkPage.mockReset().mockResolvedValue({ issues: [] });
	});
	afterEach(() => {
		process.exitCode = undefined;
		process.argv[2] = originalArgument;
		vi.restoreAllMocks();
	});

	it('checks every page once with the shared settings and passes', async () => {
		const urls = ['a', 'b', 'c', 'd', 'e', 'f'];
		expect(await runWithPages(urls)).toBeUndefined();
		expect(checkPage.mock.calls.map(([url]) => url).sort()).toEqual(urls);
		expect(checkPage).toHaveBeenCalledWith('a', { runners: ['axe'] });
	});

	it('fails when one page has an issue', async () => {
		checkPage.mockImplementation(async (url) => ({
			issues: url === 'b' ? [{ message: 'No alt text', selector: 'img', context: '<img>' }] : [],
		}));
		expect(await runWithPages(['a', 'b'])).toBe(1);
	});

	it('fails when one page cannot be checked', async () => {
		checkPage.mockRejectedValueOnce(new Error('net::ERR_CONNECTION_REFUSED'));
		expect(await runWithPages(['a', 'b'])).toBe(1);
	});

	it('fails when there are no pages to check', async () => {
		await expect(runWithPages([])).rejects.toThrow('No pages to check');
	});
});
