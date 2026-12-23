import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Security audit run-1. deploy.sh runs with every credential Joe has, so its guards
// are pinned here: removing one fails npm test (and the pre-push hook).
const deploy = readFileSync('deploy.sh', 'utf8');

describe('deploy.sh guards', () => {
	it('plans first and never auto-approves an apply', () => {
		expect(deploy).not.toMatch(/-auto-approve/);
		expect(deploy).toMatch(/tofu -chdir="\$TOFU_DIR" plan .*-out="\$TOFU_PLAN"/);
		expect(deploy).toContain(String.raw`grep -vxE 'null_resource\.(push_content|purge_cache)'`);
	});

	it("moves into its own checkout before any git call, so another repo's .env is never sourced", () => {
		const cd = deploy.indexOf('cd "$SCRIPT_DIR"\n');
		expect(cd).toBeGreaterThan(-1);
		expect(cd).toBeLessThan(deploy.search(/^[^#\n]*\bgit /m));
	});

	it('requires purge credentials before deploying', () => {
		expect(deploy).toMatch(
			/CLOUDFLARE_ZONE_ID:-\}" \|\| -z "\$\{CLOUDFLARE_API_TOKEN:-\}" \]\]; then[\s\S]{0,400}exit 1/,
		);
	});

	it('only exempts snapshot commits that touch only the snapshot', () => {
		expect(deploy).toContain("grep -qvE '^(src/data/now-feed\\.json|public/images/now/)'");
	});

	it('builds against a node_modules installed from the same lockfile', () => {
		expect(deploy).toContain('cmp -s "$MAIN_DIR/package-lock.json" "$BUILD_DIR/package-lock.json"');
	});

	it("builds with its own Astro cache, never the main checkout's", () => {
		expect(deploy).not.toContain('ln -s "$MAIN_DIR/node_modules" ');
		expect(deploy).not.toMatch(/rm -rf "\$MAIN_DIR\/node_modules/);
		expect(deploy).toContain('ln -s "$entry" "$BUILD_DIR/node_modules/"');
	});

	it('builds while CI runs, and ships only after both pass', () => {
		const build = deploy.indexOf('build_copy >"$BUILD_LOG" 2>&1 &');
		const ci = deploy.indexOf('scripts/wait-for-ci.sh" "$TARGET"');
		const buildChecked = deploy.indexOf('if ! wait "$BUILD_PID"; then');
		const lock = deploy.indexOf('take_deploy_lock "$LOCK_DIR"');
		const apply = deploy.indexOf('tofu -chdir="$TOFU_DIR" apply');
		expect(build).toBeGreaterThan(0);
		expect(build).toBeLessThan(ci);
		expect(ci).toBeLessThan(buildChecked);
		expect(buildChecked).toBeLessThan(lock);
		expect(lock).toBeLessThan(apply);
	});

	// The build copy now exists before the lock is taken: exiting then must not delete
	// another deploy's lock
	it('removes the deploy lock only once it holds it', () => {
		expect(deploy).toContain('if [[ "$LOCK_TAKEN" == "1" ]]; then rm -rf "$LOCK_DIR"; fi');
		expect(deploy).not.toMatch(/trap '[^']*rm -rf "\$LOCK_DIR"/);
		expect(deploy.indexOf('LOCK_TAKEN=1')).toBeGreaterThan(
			deploy.indexOf('take_deploy_lock "$LOCK_DIR"'),
		);
	});

	// A red CI exits while the build runs: npm and Astro must go with it, not run on orphaned
	it('kills the whole background build when it exits early', () => {
		expect(deploy).toMatch(/set -m\nbuild_copy >"\$BUILD_LOG" 2>&1 &\nBUILD_PID=\$!\nset \+m/);
		expect(deploy).toContain('kill -- "-$BUILD_PID"');
	});

	it('parses', () => {
		expect(() => execFileSync('bash', ['-n', 'deploy.sh'])).not.toThrow();
	});
});

// Runs the lock from scripts/deploy-lock.sh on a throwaway lock folder, with two tries
// and no wait between them
function takeLock(lockPid: number) {
	const dir = mkdtempSync(join(tmpdir(), 'deploy-lock-'));
	const lock = join(dir, 'deploy.lock');
	try {
		mkdirSync(lock);
		writeFileSync(join(lock, 'pid'), String(lockPid));
		const run = spawnSync(
			'bash',
			['-c', 'source scripts/deploy-lock.sh; take_deploy_lock "$1" && echo TOOK', '_', lock],
			{ env: { ...process.env, DEPLOY_LOCK_TRIES: '2', DEPLOY_LOCK_WAIT: '0' }, encoding: 'utf8' },
		);
		return { ...run, lockLeft: existsSync(lock) };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

// Runs deploy.sh's api.github.com check with stub curl, dscacheutil and dig on PATH:
// each prints an address (or succeeds) only when told to
function checkGitHubApi(
	reachable: boolean,
	cacheResolves: boolean,
	digResolves: boolean,
	env = {},
) {
	const start = deploy.indexOf('if [[ "${SKIP_CI:-}" != "1"');
	const block = deploy.slice(start, deploy.indexOf('\nfi\n', deploy.indexOf('exit 1', start)) + 4);
	const bin = mkdtempSync(join(tmpdir(), 'deploy-dns-'));
	try {
		const stub = (name: string, body: string) =>
			writeFileSync(join(bin, name), `#!/bin/bash\n${body}\n`, { mode: 0o755 });
		stub('curl', `exit ${reachable ? 0 : 28}`);
		stub('dscacheutil', cacheResolves ? 'echo "ip_address: 140.82.112.6"' : '');
		stub('dig', digResolves ? 'echo 140.82.112.6' : '');
		return spawnSync('bash', ['-c', `${block}\necho WENT_ON`], {
			env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, ...env },
			encoding: 'utf8',
		});
	} finally {
		rmSync(bin, { recursive: true, force: true });
	}
}

describe('deploy.sh api.github.com check', () => {
	it('goes on when GitHub answers', () => {
		expect(checkGitHubApi(true, true, true).stdout).toContain('WENT_ON');
	});

	it("names a stuck DNS cache when the Mac can't resolve what the DNS servers can", () => {
		const run = checkGitHubApi(false, false, true);
		expect(run.status).toBe(1);
		expect(run.stderr).toContain('sudo dscacheutil -flushcache');
	});

	it('blames the network or GitHub, not the cache, when the name resolves', () => {
		const run = checkGitHubApi(false, true, true);
		expect(run.status).toBe(1);
		expect(run.stderr).not.toContain('dscacheutil');
		expect(run.stderr).toContain('githubstatus.com');
	});

	it('is skipped when neither step that needs GitHub runs', () => {
		const skipped = { SKIP_CI: '1', SKIP_NOW_REFRESH: '1' };
		expect(checkGitHubApi(false, false, false, skipped).stdout).toContain('WENT_ON');
	});

	it('runs before the CI wait', () => {
		expect(deploy.indexOf('api.github.com/zen')).toBeLessThan(deploy.indexOf('wait-for-ci.sh'));
	});
});

// Runs deploy.sh's already-live check with a stub curl that prints `body` and exits `status`
function checkAlreadyLive(body: string, status: number) {
	const start = deploy.indexOf('exit_if_already_live() {');
	const fn = deploy.slice(start, deploy.indexOf('\n}\n', start) + 3);
	const bin = mkdtempSync(join(tmpdir(), 'deploy-live-'));
	try {
		writeFileSync(join(bin, 'curl'), `#!/bin/bash\nprintf '%s' '${body}'\nexit ${status}\n`, {
			mode: 0o755,
		});
		const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
		return spawnSync(
			'bash',
			['-c', `set -euo pipefail\n${fn}\nexit_if_already_live\necho WENT_ON`],
			{
				env: {
					...process.env,
					PATH: `${bin}:${process.env.PATH}`,
					SITE_URL: 'https://x',
					TARGET: head,
				},
				encoding: 'utf8',
			},
		);
	} finally {
		rmSync(bin, { recursive: true, force: true });
	}
}

describe('deploy.sh already-live check', () => {
	it('stops when the live site already runs the commit', () => {
		const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
		const run = checkAlreadyLive(head, 0);
		expect(run.status).toBe(0);
		expect(run.stdout).toContain('Already live');
		expect(run.stdout).not.toContain('WENT_ON');
	});

	it("says so when it can't read the live commit, then deploys", () => {
		const run = checkAlreadyLive('', 7);
		expect(run.stderr).toContain('curl exit 7');
		expect(run.stdout).toContain('WENT_ON');
	});
});

describe('deploy.sh lock', () => {
	it('waits for CI before taking the lock, so a deploy never holds it through the CI wait', () => {
		const script = readFileSync('deploy.sh', 'utf8');
		expect(script.indexOf('scripts/wait-for-ci.sh')).toBeGreaterThan(0);
		expect(script.indexOf('scripts/wait-for-ci.sh')).toBeLessThan(
			script.indexOf('take_deploy_lock "$LOCK_DIR"'),
		);
	});

	it('waits while another deploy holds the lock, and gives up after its tries', () => {
		const run = takeLock(process.pid);
		expect(run.status).not.toBe(0);
		expect(run.stdout).toContain('Another deploy is running');
		expect(run.stderr).toContain('still waiting for another deploy');
		expect(run.lockLeft).toBe(true);
	});

	it('takes over a lock whose deploy is gone, and releases it on exit', () => {
		const run = takeLock(2 ** 22 + 12345); // above macOS and Linux pid limits
		expect(run.stdout).toContain('Taking over a stale deploy lock');
		expect(run.stdout).toContain('TOOK');
		expect(run.lockLeft).toBe(false);
	});

	// curl already prints 000 for %{http_code} when it can't connect, so a fallback
	// `|| echo "000"` reported a down route as "returned 000000"
	it("keeps curl's own 000 when a smoke-checked route cannot connect", () => {
		expect(deploy).not.toMatch(/%\{http_code\}[^\n]*\|\| echo "000"/);
	});
});

describe('deploy.sh CI watcher after a content deploy', () => {
	// The deploy deletes its build copy on exit, and from there every gh call in the watcher failed:
	// it never saw CI and put up a false "CI failed" each time (2026-12-23)
	it('keeps working once the build copy is deleted', () => {
		const block =
			/^if \[\[ "\$DEPLOY_KIND" == "content" \]\]; then\n {4}# Nothing waited[\s\S]*?^fi$/m.exec(
				deploy,
			)?.[0];
		expect(block).toBeDefined();
		const root = mkdtempSync(join(tmpdir(), 'ci-watch-'));
		try {
			for (const dir of ['build', 'main', 'scripts', '.cache', 'bin']) mkdirSync(join(root, dir));
			writeFileSync(
				join(root, 'scripts/wait-for-ci.sh'),
				'sleep 0.3\ngit init -q . && echo ok >"$HOME/result"\n',
			);
			writeFileSync(join(root, 'bin/osascript'), '#!/bin/bash\necho notified >"$HOME/result"\n', {
				mode: 0o755,
			});
			const script = `cd "$HOME/build"\n${block}\ncd "$HOME" && rm -rf "$HOME/build"
for _ in $(seq 1 50); do [[ -s "$HOME/result" ]] && break; sleep 0.1; done\ncat "$HOME/result"`;
			const run = spawnSync('bash', ['-c', script], {
				encoding: 'utf8',
				env: {
					...process.env,
					HOME: root,
					PATH: `${root}/bin:${process.env.PATH}`,
					DEPLOY_KIND: 'content',
					TARGET: 'abcdef1234567890',
					SCRIPT_DIR: root,
					MAIN_DIR: join(root, 'main'),
				},
			});
			expect(run.stdout.trim().split('\n').at(-1)).toBe('ok');
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
});

describe('.gitignore', () => {
	it('ignores every .env variant and key files', () => {
		const ignored = (file: string) => {
			try {
				execFileSync('git', ['check-ignore', '-q', file]);
				return true;
			} catch {
				return false;
			}
		};
		for (const file of ['.env', '.env.local', '.env.development', 'id.pem', 'server.key']) {
			expect(ignored(file), file).toBe(true);
		}
	});
});
