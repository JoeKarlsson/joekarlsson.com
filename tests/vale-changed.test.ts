import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// CI hands vale-changed.sh the push's base commit; when that commit can't be fetched,
// the voice lint used to print "skipping" and pass, so no post was ever checked
describe('vale-changed.sh', () => {
	it('fails when the base commit it was given is missing', () => {
		const run = spawnSync('bash', [resolve('scripts/vale-changed.sh')], {
			encoding: 'utf8',
			env: { ...process.env, VALE_BASE: '0'.repeat(40) },
		});
		expect(run.status).toBe(1);
		expect(run.stderr).toContain('not available');
	});
});
