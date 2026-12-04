import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Runs a snippet with scripts/deploy-phases.sh sourced; SECONDS is set by hand to fake time.
// Unset first, SECONDS is a plain variable: bash's own keeps counting after an assignment, so a
// clock tick between `SECONDS=378` and the read made 522s come out 521s on CI (2026-12-04).
function phases(script: string, env: Record<string, string> = {}) {
	return spawnSync(
		'bash',
		['-c', `set -euo pipefail; unset SECONDS; source scripts/deploy-phases.sh; ${script}`],
		{
			encoding: 'utf8',
			env: { ...process.env, ...env },
		},
	);
}

describe('deploy phase timing', () => {
	it('times each phase and flags the ones over budget', () => {
		const run = phases(`
			SECONDS=0; start_phase "CI wait" 480
			SECONDS=300; add_phase "build" 320 300
			start_phase "content push" 60
			SECONDS=378; start_phase "waiting for another deploy" 0
			SECONDS=900; print_phases
			printf 'slow:%s' "$DEPLOY_SLOW_PHASES"`);
		expect(run.status).toBe(0);
		expect(run.stdout).toContain('   300s  CI wait\n');
		expect(run.stdout).toContain('   320s  build  SLOW (budget 300s)\n');
		expect(run.stdout).toContain('    78s  content push  SLOW (budget 60s)\n');
		// No budget: another deploy's turn is never this deploy's slowness
		expect(run.stdout).toContain('   522s  waiting for another deploy\n');
		expect(run.stdout).toContain('   900s  total');
		expect(run.stdout).toContain('slow:build: 320s, budget 300s\ncontent push: 78s, budget 60s\n');
	});
});

// A stub gh on PATH that answers `issue list` with openIssue and logs every other call
function reportSpeed(slow: boolean, openIssue: string, listFails = false) {
	const dir = mkdtempSync(join(tmpdir(), 'deploy-phases-'));
	try {
		const log = join(dir, 'gh.log');
		writeFileSync(
			join(dir, 'gh'),
			`#!/bin/bash\nif [[ "$2" == list ]]; then ${listFails ? 'exit 1' : `echo "${openIssue}"`}; exit; fi\necho "$*" >> "${log}"\n`,
		);
		chmodSync(join(dir, 'gh'), 0o755);
		const run = phases(
			`SECONDS=0; start_phase "content push" 60; SECONDS=${slow ? 90 : 20}; print_phases; report_deploy_speed abc12345`,
			{ PATH: `${dir}:${process.env.PATH}` },
		);
		// No log file: gh was asked nothing besides the list
		const calls = existsSync(log) ? readFileSync(log, 'utf8') : '';
		return { ...run, calls };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

describe('add_phase', () => {
	// The build's time comes from a line in its log: if that line goes missing, the deploy
	// must go on (2026-12-02: an empty time failed printf, and set -e stopped the deploy)
	it('leaves out a phase with no time instead of stopping the deploy', () => {
		const run = phases('add_phase "build" "" 300; echo "went on"');
		expect(run.status).toBe(0);
		expect(run.stdout).toBe('went on\n');
		expect(run.stderr).toContain('no time recorded for "build"');
	});
});

describe('report_deploy_speed', () => {
	it('opens the issue for a slow deploy when none is open', () => {
		const run = reportSpeed(true, '');
		expect(run.status).toBe(0);
		expect(run.calls).toMatch(/^issue create --title Deploy speed check --body Deploy of abc12345/);
		expect(run.calls).toContain('content push: 90s, budget 60s');
		expect(run.stderr).toContain('WARNING: this deploy was slow');
	});

	it('comments on the open issue instead of opening a second', () => {
		const run = reportSpeed(true, '42');
		expect(run.calls).toMatch(/^issue comment 42 --body/);
	});

	it('closes the open issue once a deploy is back within budget', () => {
		const run = reportSpeed(false, '42');
		expect(run.calls).toBe(
			'issue close 42 --comment Deploy of abc12345 ran within every budget.\n',
		);
	});

	it('leaves GitHub alone when a deploy is within budget and nothing is open', () => {
		expect(reportSpeed(false, '').calls).toBe('');
	});

	it("says so, and still succeeds, when it can't reach GitHub", () => {
		const run = reportSpeed(true, '', true);
		expect(run.status).toBe(0);
		expect(run.stderr).toContain("couldn't read GitHub issues");
		expect(run.calls).toBe('');
	});
});
