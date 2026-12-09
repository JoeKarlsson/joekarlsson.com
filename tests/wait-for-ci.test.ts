import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

// A stub `gh` whose first `failures` polls of the run fail like GitHub's 500s did on
// 2026-12-09, then report a passing run. `sleep` is stubbed so the test doesn't wait.
function runWaitForCi(failures: number) {
	const dir = mkdtempSync(join(tmpdir(), 'wait-for-ci-'));
	const counter = join(dir, 'polls');
	writeFileSync(counter, '0');
	writeFileSync(
		join(dir, 'gh'),
		`#!/bin/bash
if [[ "$1 $2" == "run list" ]]; then echo 123; exit 0; fi
n=$(cat "${counter}"); echo $((n + 1)) > "${counter}"
if (( n < ${failures} )); then echo "HTTP 502: Server Error" >&2; exit 1; fi
printf 'Build\\tcompleted\\tsuccess\\n'
`,
	);
	writeFileSync(join(dir, 'sleep'), '#!/bin/bash\nexit 0\n');
	chmodSync(join(dir, 'gh'), 0o755);
	chmodSync(join(dir, 'sleep'), 0o755);
	cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
	return spawnSync('bash', ['scripts/wait-for-ci.sh', 'abcdef1234567890'], {
		encoding: 'utf8',
		env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
	});
}

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

describe('wait-for-ci.sh', () => {
	it('keeps polling through a few failed API calls and passes when CI does', () => {
		const result = runWaitForCi(2);
		expect(result.status).toBe(0);
		expect(result.stderr).toContain('failed (2 in a row)');
		expect(result.stdout).toContain('CI passed');
	});

	it('stops the deploy after a minute of failed API calls', () => {
		const result = runWaitForCi(6);
		expect(result.status).toBe(1);
		expect(result.stderr).toContain("GitHub's API failed 6 polls in a row");
	});
});
