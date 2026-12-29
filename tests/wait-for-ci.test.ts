import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const PASSED = 'Build\tcompleted\tsuccess\t';
const STALLED = 'E2E\tcompleted\tcancelled\tInitialize containers';

// A stub `gh` whose first calls fail like GitHub's 500s and 502s did on 2026-12-09, then
// find the run and report its jobs: each poll prints the next of `polls` (the last one repeats).
// `sleep` is stubbed so the test doesn't wait.
function runWaitForCi({
	lookupFailures = 0,
	pollFailures = 0,
	polls = [PASSED],
	sha = 'a'.repeat(40),
}) {
	const dir = mkdtempSync(join(tmpdir(), 'wait-for-ci-'));
	cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
	writeFileSync(join(dir, 'list'), '0');
	writeFileSync(join(dir, 'view'), '0');
	writeFileSync(join(dir, 'rerun'), '0');
	polls.forEach((poll, index) => writeFileSync(join(dir, `poll${index}`), `${poll}\n`));
	writeFileSync(
		join(dir, 'gh'),
		`#!/bin/bash
echo "$@" >> "${dir}/args"; calls="${dir}/$2"; n=$(cat "$calls"); echo $((n + 1)) > "$calls"
failures=$([[ "$2" == list ]] && echo ${lookupFailures} || echo ${pollFailures})
if (( n < failures )); then echo "HTTP 502: Server Error" >&2; exit 1; fi
if [[ "$2" == rerun ]]; then exit 0; fi
if [[ "$2" == list ]]; then echo 123; exit 0; fi
poll=$(( n - failures )); (( poll > ${polls.length - 1} )) && poll=${polls.length - 1}
printf '%b' "$(cat "${dir}/poll$poll")"
`,
	);
	writeFileSync(join(dir, 'sleep'), '#!/bin/bash\nexit 0\n');
	chmodSync(join(dir, 'gh'), 0o755);
	chmodSync(join(dir, 'sleep'), 0o755);
	const result = spawnSync('bash', ['scripts/wait-for-ci.sh', sha], {
		encoding: 'utf8',
		env: { ...process.env, PATH: `${dir}:${process.env.PATH}` },
	});
	return {
		...result,
		reruns: Number(readFileSync(join(dir, 'rerun'), 'utf8')),
		args: readFileSync(join(dir, 'args'), 'utf8'),
	};
}

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

describe('wait-for-ci.sh', () => {
	it('looks for the full commit ID when given a short one', () => {
		const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
		expect(runWaitForCi({ sha: head.slice(0, 10) }).args).toContain(`"${head}"`);
	});

	it('keeps looking for the run through failed API calls', () => {
		const result = runWaitForCi({ lookupFailures: 2 });
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('CI passed');
	});

	it('keeps polling through a few failed API calls and passes when CI does', () => {
		const result = runWaitForCi({ pollFailures: 2 });
		expect(result.status).toBe(0);
		expect(result.stderr).toContain('failed (2 in a row)');
		expect(result.stdout).toContain('CI passed');
	});

	it('stops the deploy after a minute of failed API calls', () => {
		const result = runWaitForCi({ pollFailures: 6 });
		expect(result.status).toBe(1);
		expect(result.stderr).toContain("GitHub's API failed 6 polls in a row");
	});

	it('reruns a job once when it stalled pulling its container, then passes', () => {
		const result = runWaitForCi({ polls: [STALLED, PASSED] });
		expect(result.reruns).toBe(1);
		expect(result.stderr).toContain('stalled pulling its container image');
		expect(result.status).toBe(0);
	});

	it('stops the deploy when the rerun stalls too', () => {
		const result = runWaitForCi({ polls: [STALLED] });
		expect(result.reruns).toBe(1);
		expect(result.status).toBe(1);
		expect(result.stderr).toContain('CI failed');
	});

	it('never reruns a job that failed running its tests', () => {
		const result = runWaitForCi({ polls: ['E2E\tcompleted\tfailure\tRun Playwright tests'] });
		expect(result.reruns).toBe(0);
		expect(result.status).toBe(1);
	});

	it('stops on a failed step whose job GitHub never closed', () => {
		const result = runWaitForCi({ polls: ['Security Audit\tin_progress\t\tRun actions/checkout'] });
		expect(result.status).toBe(1);
		expect(result.stderr).toContain('Security Audit (step "Run actions/checkout", job still open)');
	});
});
