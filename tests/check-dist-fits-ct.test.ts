import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// A dist of distMb against a main.tf giving the CT memoryMb
function check(memoryMb: number, distMb: number) {
	const dir = mkdtempSync(join(tmpdir(), 'dist-fits-'));
	try {
		mkdirSync(join(dir, 'dist'));
		writeFileSync(join(dir, 'dist', 'big.bin'), Buffer.alloc(distMb * 1024 * 1024, 1));
		writeFileSync(join(dir, 'main.tf'), `module "c" {\n  memory        = ${memoryMb} # note\n}\n`);
		return spawnSync(
			'bash',
			['scripts/check-dist-fits-ct.sh', join(dir, 'dist'), join(dir, 'main.tf')],
			{ encoding: 'utf8' },
		);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

describe("the dist must fit in CT 165's page cache (2026-11-27 stall)", () => {
	it('refuses a dist too big for the memory', () => {
		const run = check(300, 60);
		expect(run.status).toBe(1);
		expect(run.stderr).toContain('Raise memory');
	});

	it('warns near the limit and goes on', () => {
		const run = check(350, 20);
		expect(run.status).toBe(0);
		expect(run.stderr).toContain('WARNING: dist is 20 MB');
	});

	it('says nothing when it fits', () => {
		const run = check(2048, 5);
		expect(run.status).toBe(0);
		expect(run.stderr).toBe('');
	});

	it('runs in deploy.sh before the plan', () => {
		const deploy = readFileSync('deploy.sh', 'utf8');
		const guard = deploy.indexOf('check-dist-fits-ct.sh');
		expect(guard).toBeGreaterThan(0);
		expect(guard).toBeLessThan(deploy.indexOf('tofu -chdir="$TOFU_DIR" plan'));
	});
});
