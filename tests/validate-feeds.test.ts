import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

// It used to check only sitemap-index.xml, so a broken sitemap-0.xml (the one with the URLs) passed
const root = mkdtempSync(join(tmpdir(), 'validate-feeds-'));
mkdirSync(join(root, 'dist'));
writeFileSync(join(root, 'dist/rss.xml'), '<rss><channel></channel></rss>');
writeFileSync(join(root, 'dist/sitemap-index.xml'), '<sitemapindex></sitemapindex>');
writeFileSync(join(root, 'dist/sitemap-0.xml'), '<urlset><url></urlset>');
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('validate-feeds.sh', () => {
	it('fails on a broken sitemap the index points at', () => {
		const run = spawnSync('bash', [resolve('scripts/validate-feeds.sh')], {
			cwd: root,
			encoding: 'utf8',
		});
		expect(run.stdout).toContain('ERROR: dist/sitemap-0.xml is not valid XML');
		expect(run.status).toBe(1);
	});
});
