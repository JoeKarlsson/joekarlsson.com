import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const script = resolve('scripts/convert-staged-images.sh');

// Runs the pre-commit hook on one staged PNG with a stub git on PATH whose unstaged-edits
// read (`git diff --name-only -- src`) exits `diffStatus`, and a stub node that logs its calls
function convertStagedPng(diffStatus: number) {
	const root = mkdtempSync(join(tmpdir(), 'convert-staged-'));
	try {
		const bin = join(root, 'bin');
		const nodeCalls = join(root, 'node-calls');
		mkdirSync(bin);
		mkdirSync(join(root, 'public/images'), { recursive: true });
		writeFileSync(join(root, 'public/images/a.png'), '');
		const stub = (name: string, body: string) =>
			writeFileSync(join(bin, name), `#!/bin/bash\n${body}\n`, { mode: 0o755 });
		stub(
			'git',
			`case "$*" in
*"diff --cached"*) echo public/images/a.png ;;
*"diff --name-only -- src"*) echo "fatal: index is corrupt" >&2; exit ${diffStatus} ;;
esac`,
		);
		stub('node', `echo "$*" >> '${nodeCalls}'`);
		const run = spawnSync('bash', [script], {
			cwd: root,
			env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
			encoding: 'utf8',
		});
		const converted = existsSync(nodeCalls) ? readFileSync(nodeCalls, 'utf8') : '';
		return { ...run, converted };
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
}

describe('convert-staged-images.sh', () => {
	it('converts a staged PNG when git can list the unstaged edits', () => {
		const run = convertStagedPng(0);
		expect(run.status).toBe(0);
		expect(run.converted).toContain('scripts/convert-images-to-webp.mjs public/images/a.png');
	});

	// Reading a failed diff as "no unstaged edits" would stage a dirty file's rewrite
	it('stops before converting when git cannot list the unstaged edits', () => {
		const run = convertStagedPng(128);
		expect(run.status).not.toBe(0);
		expect(run.stderr).toContain('fatal: index is corrupt');
		expect(run.converted).toBe('');
	});
});
