#!/usr/bin/env node
/**
 * Holds a Claude session's finish until a change has had the review its files need (CLAUDE.md,
 * Checks). Two gates, each with its own state file under .claude/design-gate/:
 *
 *   design   layouts, components, styles and .astro pages          design-reviewer and friends
 *   dataviz  charts, diagrams, animated figures, markdown tables   dataviz-reviewer
 *
 * Hooked from .claude/settings.json:
 *
 *   Stop          node scripts/design-review-gate.mjs stop                   blocks while a gate has no review
 *   SubagentStop  node scripts/design-review-gate.mjs subagent-stop          records one when a reviewer finishes
 *   by hand       node scripts/design-review-gate.mjs waive [gate] "<why>"   when no review is needed (12+ chars, 5 per gate)
 *
 * The change is the worktree against its merge base with origin/main (commits not pushed,
 * uncommitted and untracked files). A review covers later edits to the same files, so fixing
 * its findings needs no second review; touching a file it didn't cover does. It never traps a
 * session: after 3 blocks for one change, the finish goes through with a note.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_BLOCKS = 3;
const MAX_WAIVERS = 5;

const DESIGN_PATH = /^src\/(layouts|components|styles)\/|^src\/pages\/.*\.astro$/;
// The figure scripts and their data, the collage renderer, and the SVGs they write into posts
const DATAVIZ_PATH =
	/^scripts\/(diagrams|collage)\/|^public\/images\/(blog|newsletter|papers|talks|reviews|work)\/.+\.svg$/;
const CONTENT_PATH = /^src\/content\/.+\.mdx?$/;
const TABLE_ROW = /^\s*\|.*\|\s*$/;

export const isDesignPath = (path) => DESIGN_PATH.test(path);
export const isDatavizPath = (path) => DATAVIZ_PATH.test(path);

/** Whether a unified diff adds or removes a markdown table row */
export const diffTouchesTable = (diff) =>
	diff.split('\n').some((line) => /^[+-](?![+-])/.test(line) && TABLE_ROW.test(line.slice(1)));

export const GATES = {
	design: {
		file: 'state.json',
		reviewers: ['design-reviewer', 'design-critic', 'design-evidence', 'typography-reviewer'],
		what: 'no design review',
		ask: 'Run the design-reviewer agent on the built page (CLAUDE.md, Checks) and fix its High and Medium findings',
	},
	dataviz: {
		file: 'dataviz.json',
		reviewers: ['dataviz-reviewer'],
		what: 'no data graphics review',
		ask: 'Run the dataviz-reviewer agent on each changed chart, table, diagram or animated figure (CLAUDE.md, Checks) and fix its High and Medium findings',
	},
};

/** 'allow', 'block' or 'capped' for one gate's change, given what its state file holds */
export function decide(change, state) {
	if (change.paths.length === 0) return 'allow';
	const reviewed = state.reviews.some(
		(review) =>
			review.hash === change.hash || change.paths.every((path) => review.paths.includes(path)),
	);
	if (reviewed || state.waivers.some((waiver) => waiver.hash === change.hash)) return 'allow';
	return (state.blocks[change.hash] ?? 0) >= MAX_BLOCKS ? 'capped' : 'block';
}

/** The checkouts a brief names by full path; naming a worktree inside the main checkout doesn't name the main one */
export const worktreesNamedIn = (brief, worktrees) =>
	worktrees.filter((path) =>
		brief
			.split(path)
			.slice(1)
			.some((after) => !/^([\w-]|\/\.claude\/worktrees\/)/.test(after)),
	);

const git = (root, ...args) =>
	execFileSync('git', ['-C', root, ...args], {
		encoding: 'utf8',
		stdio: ['ignore', 'pipe', 'pipe'],
		maxBuffer: 64 * 1024 * 1024,
	}).trim();

function hashPaths(root, paths) {
	const hash = createHash('sha256');
	for (const path of paths) {
		const file = join(root, path);
		hash.update(`${path}\0${existsSync(file) ? readFileSync(file, 'utf8') : '<deleted>'}\0`);
	}
	return hash.digest('hex').slice(0, 16);
}

/** The worktree's change split by gate: { root, design: { paths, hash }, dataviz: { paths, hash } } */
function currentChanges(cwd) {
	let root;
	try {
		root = git(cwd, 'rev-parse', '--show-toplevel');
	} catch {
		return null; // the session's cwd moved out of the repo: nothing here to review
	}
	let base = 'HEAD';
	try {
		base = git(root, 'merge-base', 'HEAD', 'origin/main');
	} catch {
		// no origin/main (a fresh clone without a remote): only uncommitted work counts
	}
	const tracked = git(root, 'diff', '--name-only', base).split('\n').filter(Boolean);
	const untracked = git(root, 'ls-files', '--others', '--exclude-standard')
		.split('\n')
		.filter(Boolean);
	const changed = [...new Set([...tracked, ...untracked])];

	const changesTable = (path) => {
		if (!CONTENT_PATH.test(path)) return false;
		if (!untracked.includes(path)) return diffTouchesTable(git(root, 'diff', base, '--', path));
		const file = join(root, path);
		return (
			existsSync(file) &&
			readFileSync(file, 'utf8')
				.split('\n')
				.some((line) => TABLE_ROW.test(line))
		);
	};
	const split = (paths) => ({ paths, hash: hashPaths(root, paths) });
	return {
		root,
		design: split(changed.filter(isDesignPath).sort()),
		dataviz: split(changed.filter((path) => isDatavizPath(path) || changesTable(path)).sort()),
	};
}

function loadState(root, gate) {
	const file = join(root, '.claude/design-gate', GATES[gate].file);
	const state = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
	return {
		file,
		state: {
			reviews: state.reviews ?? [],
			waivers: state.waivers ?? [],
			blocks: state.blocks ?? {},
		},
	};
}

function saveState(file, state) {
	mkdirSync(join(file, '..'), { recursive: true });
	writeFileSync(file, `${JSON.stringify(state, null, '\t')}\n`);
}

/**
 * The checkouts a finished reviewer covered: the session's own, plus any worktree its brief names. The
 * session's cwd can be back in the main checkout by then, and the review went unrecorded (2026-12-29).
 */
function reviewedChanges(input, own) {
	const transcript = input.agent_transcript_path;
	if (!transcript || !existsSync(transcript)) return [own];
	const brief = readFileSync(transcript, 'utf8').split('\n', 1)[0];
	const worktrees = git(own.root, 'worktree', 'list', '--porcelain')
		.split('\n')
		.filter((line) => line.startsWith('worktree '))
		.map((line) => line.slice('worktree '.length))
		.filter((path) => path !== own.root && existsSync(path));
	return [own, ...worktreesNamedIn(brief, worktrees).map(currentChanges)];
}

const readHookInput = () => JSON.parse(readFileSync(0, 'utf8') || '{}');

function main() {
	const [command, ...rest] = process.argv.slice(2);
	const input = command === 'waive' ? {} : readHookInput();
	const changes = currentChanges(input.cwd ?? process.cwd());
	if (!changes) return;
	const at = new Date().toISOString();

	if (command === 'subagent-stop') {
		const agent = String(input.agent_type ?? '');
		for (const [gate, { reviewers }] of Object.entries(GATES)) {
			if (!reviewers.some((name) => agent === name || agent.endsWith(`:${name}`))) continue;
			for (const reviewed of reviewedChanges(input, changes)) {
				const change = reviewed[gate];
				if (!change.paths.length) continue;
				const { file, state } = loadState(reviewed.root, gate);
				state.reviews.push({ hash: change.hash, paths: change.paths, by: agent, at });
				saveState(file, state);
			}
		}
		return;
	}

	if (command === 'waive') {
		const gate = Object.hasOwn(GATES, rest[0]) ? rest.shift() : 'design';
		const reason = rest.join(' ').trim();
		if (reason.length < 12) throw new Error('Give a reason of 12 or more characters');
		const { file, state } = loadState(changes.root, gate);
		if (state.waivers.length >= MAX_WAIVERS) {
			throw new Error(`${MAX_WAIVERS} waivers already in ${file}: run the ${gate} review instead`);
		}
		const change = changes[gate];
		state.waivers.push({ hash: change.hash, paths: change.paths, reason, at });
		saveState(file, state);
		for (const waiver of state.waivers)
			console.log(`${waiver.at}  ${waiver.paths.join(', ')}: ${waiver.reason}`);
		return;
	}

	if (command !== 'stop')
		throw new Error(
			'Usage: design-review-gate.mjs stop | subagent-stop | waive [design|dataviz] "<reason>"',
		);
	const notes = [];
	for (const [gate, { what, ask }] of Object.entries(GATES)) {
		const change = changes[gate];
		const { file, state } = loadState(changes.root, gate);
		const verdict = decide(change, state);
		if (verdict === 'allow') continue;
		if (verdict === 'capped') {
			notes.push(
				`${gate} gate: ${change.paths.join(', ')} changed with ${what} recorded, let through after ${MAX_BLOCKS} blocks.`,
			);
			continue;
		}
		state.blocks[change.hash] = (state.blocks[change.hash] ?? 0) + 1;
		saveState(file, state);
		console.log(
			JSON.stringify({
				decision: 'block',
				reason:
					`This change touches ${change.paths.join(', ')} and ${what} is recorded for it ` +
					`(block ${state.blocks[change.hash]} of ${MAX_BLOCKS}). ${ask}, or, when there is nothing to review, run ` +
					`\`node scripts/design-review-gate.mjs waive ${gate} "<reason>"\`. If you are asking Joe something, say so and stop again.`,
			}),
		);
		return;
	}
	if (notes.length) console.log(JSON.stringify({ systemMessage: notes.join(' ') }));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
