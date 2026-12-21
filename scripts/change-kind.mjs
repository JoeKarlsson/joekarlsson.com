// Says how much a deploy has to test, from the files changed between two commits
// (DECISIONS.md 2026-12-21: a change only needs the tests it can affect):
//   tooling  nothing the built site is made from changed (CI, tests, docs, skills, deploy
//            scripts): there is nothing to deploy
//   content  only posts, reviews, data and media changed: the deploy checks the build itself
//            and ships without waiting for CI's browser tests
//   code     anything else: the full CI run gates the deploy
// A file that matches neither list counts as code, so an unknown build input gets the full run.
//
//   node scripts/change-kind.mjs <base-commit> <head-commit>   prints tooling, content or code
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const TOOLING = [
	/^\.github\//,
	/^\.claude\//,
	/^\.husky\//,
	/^\.vscode\//,
	/^tests\//,
	/^e2e\//,
	/^vale\//,
	/^docs\//,
	// Root Markdown (CLAUDE.md, DECISIONS.md, README.md...): no page imports any of it
	/^[^/]+\.md$/,
	/^deploy\.sh$/,
	// The reference copy; the served one is provision.sh.tpl in the OpenTofu service
	/^Caddyfile$/,
	/^(eslint\.config\.mjs|vitest\.config\.ts|playwright\.config\.ts|knip\.config\.ts)$/,
	/^(cspell\.json|cspell-custom\.txt|osv-scanner\.toml|LICENSE)$/,
	/^\.(lychee\.toml|pa11yci\.json|lighthouserc\.json|vale\.ini|gitignore|prettierignore|prettierrc[^/]*|worktreeinclude)$/,
];
const CONTENT = [/^src\/content\//, /^src\/data\//, /^public\/(images|videos|email|papers)\//];

const DEPLOY_BUILD_STEPS = ['scripts/update-now-feed.mjs'];

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](\.{1,2}\/[^'"]+)['"]/g;
const EXTENSIONS = ['', '.mjs', '.js', '.ts', '/index.mjs', '/index.js', '/index.ts'];
const SOURCE = /\.(astro|ts|mjs|js|mts)$/;
// Imported data counts as a build input too, but holds no imports to follow
const IMPORTABLE = /\.(astro|ts|mjs|js|mts|json)$/;

function sourceFiles(dir) {
	return readdirSync(dir, { withFileTypes: true, recursive: true })
		.filter((entry) => entry.isFile() && SOURCE.test(entry.name))
		.map((entry) => join(entry.parentPath, entry.name));
}

/** The files under scripts/ the site's build imports, directly or through other scripts */
export function buildReachableScripts(root = ROOT) {
	// deploy.sh runs the now-feed refresh into the build copy before building, so it and what it
	// imports shape the site as much as anything a page imports
	const reachable = new Set(DEPLOY_BUILD_STEPS);
	const queue = [
		...sourceFiles(join(root, 'src')),
		join(root, 'astro.config.mjs'),
		...DEPLOY_BUILD_STEPS.map((path) => join(root, path)),
	];
	while (queue.length) {
		const file = queue.pop();
		for (const [, specifier] of readFileSync(file, 'utf8').matchAll(IMPORT)) {
			const base = resolve(dirname(file), specifier);
			const target = EXTENSIONS.map((extension) => base + extension).find(
				(candidate) => existsSync(candidate) && IMPORTABLE.test(candidate),
			);
			const path = target && relative(root, target);
			if (path?.startsWith('scripts/') && !reachable.has(path)) {
				reachable.add(path);
				if (SOURCE.test(target)) queue.push(target);
			}
		}
	}
	return reachable;
}

/** tooling, content or code for a list of changed paths; the most demanding file decides */
export function changeKind(files, reachableScripts) {
	let kind = 'tooling';
	for (const file of files) {
		const tooling =
			TOOLING.some((pattern) => pattern.test(file)) ||
			(file.startsWith('scripts/') && !reachableScripts.has(file));
		if (tooling) continue;
		if (CONTENT.some((pattern) => pattern.test(file))) kind = 'content';
		else return { kind: 'code', because: file };
	}
	return { kind };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const [base, head] = process.argv.slice(2);
	if (!base || !head)
		throw new Error('usage: node scripts/change-kind.mjs <base-commit> <head-commit>');
	const files = execFileSync('git', ['diff', '--name-only', '--no-renames', base, head], {
		cwd: ROOT,
		encoding: 'utf8',
	})
		.split('\n')
		.filter(Boolean);
	const { kind, because } = changeKind(files, buildReachableScripts());
	if (because) console.error(`code because of ${because}`);
	console.log(kind);
}
