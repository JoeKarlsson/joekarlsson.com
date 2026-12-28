// Snapshot live homelab stats (Prometheus) and GitHub profile counts for llms.txt into
// src/data/now-feed.json. The site reads the snapshot at build time, so visitors never
// reach Prometheus. deploy.sh runs this before every build:
//   npm run update:now
import { existsSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadEnvFile } from 'node:process';
import { format, resolveConfig } from 'prettier';
import { nextGitHubPage, summarizeGitHubProfile } from './now-feed-parsing.mjs';

// deploy.sh exports the main checkout's .env before running this, including from a
// worktree, which has none; run on its own, it reads .env here. Missing values fail below.
if (existsSync('.env')) loadEnvFile('.env');

const { PROMETHEUS_URL } = process.env;
if (!PROMETHEUS_URL) throw new Error('PROMETHEUS_URL is missing from .env');

const GITHUB_USERNAME = 'JoeKarlsson';
const GITHUB_TOP_REPO_COUNT = 3;
// A sanity cap on paging so a broken `next` link can't loop forever, at 100 repos a page
const MAX_REPO_PAGES = 5;
const OUTPUT_PATH = 'src/data/now-feed.json';

async function fetchOrThrow(url, options) {
	const response = await fetch(url, options);
	if (!response.ok) throw new Error(`${url} returned ${response.status}`);
	return response;
}

const GITHUB_REQUEST_OPTIONS = {
	headers: {
		Accept: 'application/vnd.github+json',
		// Unauthenticated calls get 60 an hour, which a few deploys in a row used up.
		Authorization: `Bearer ${execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim()}`,
	},
};

async function fetchGitHubProfile() {
	const user = await (
		await fetchOrThrow(`https://api.github.com/users/${GITHUB_USERNAME}`, GITHUB_REQUEST_OPTIONS)
	).json();
	const repos = [];
	let url = `https://api.github.com/users/${GITHUB_USERNAME}/repos?type=owner&per_page=100`;
	for (let page = 1; url; page += 1) {
		if (page > MAX_REPO_PAGES)
			throw new Error(`${GITHUB_USERNAME} has over ${MAX_REPO_PAGES * 100} repos`);
		const response = await fetchOrThrow(url, GITHUB_REQUEST_OPTIONS);
		repos.push(...(await response.json()));
		url = nextGitHubPage(response.headers.get('link'));
	}
	return summarizeGitHubProfile(user, repos, { topRepoCount: GITHUB_TOP_REPO_COUNT });
}

async function queryPrometheusScalar(promql) {
	const response = await fetchOrThrow(
		`${PROMETHEUS_URL}/api/v1/query?query=${encodeURIComponent(promql)}`,
	);
	const { data } = await response.json();
	if (data.result.length !== 1) throw new Error(`Prometheus returned no value for: ${promql}`);
	return Number(data.result[0].value[1]);
}

async function fetchHomelabStats() {
	const [runningContainers, proxmoxNodes, cpuThreads, memoryBytes] = await Promise.all([
		queryPrometheusScalar('sum(pve_up{id=~"lxc/.*"})'),
		queryPrometheusScalar('count(pve_up{id=~"node/.*"})'),
		queryPrometheusScalar('sum(pve_cpu_usage_limit{id=~"node/.*"})'),
		queryPrometheusScalar('sum(pve_memory_size_bytes{id=~"node/.*"})'),
	]);
	return {
		runningContainers,
		proxmoxNodes,
		cpuThreads,
		// GiB, matching what Proxmox reports
		memoryGB: Math.round(memoryBytes / 1024 ** 3),
	};
}

const [homelab, github] = await Promise.all([fetchHomelabStats(), fetchGitHubProfile()]);
// Through Prettier: JSON.stringify puts each number of an array on its own line, and an
// unformatted snapshot committed by hand fails format:check in everyone's pre-push hook
writeFileSync(
	OUTPUT_PATH,
	await format(
		JSON.stringify({
			updatedAt: new Date().toLocaleDateString('en-CA'),
			homelab,
			github,
		}),
		{ ...(await resolveConfig(OUTPUT_PATH)), filepath: OUTPUT_PATH },
	),
);
console.log(`Wrote homelab stats and GitHub counts to ${OUTPUT_PATH}`);
