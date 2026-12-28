// Waits in CI until this run's Build job has uploaded dist.tar, then downloads it and unpacks
// dist/, so a job that checks the built site can start with the run and do its setup (container,
// checkout, npm ci, browsers) while Build builds. With `needs: build` that setup, about 50s a job,
// came after the build, on the path every deploy waits on. Fails at once if Build fails, and after
// 10 minutes without dist.
// Needs GITHUB_TOKEN with actions: read. Usage: node scripts/ci/wait-for-dist.mjs
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_TOKEN } = process.env;
for (const [name, value] of Object.entries({ GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_TOKEN })) {
	if (!value) throw new Error(`${name} is not set; this script runs in GitHub Actions`);
}
const ARTIFACT = 'dist.tar';
const BUILD_JOB = 'Build';
// WAIT_FOR_DIST_POLL_MS lets tests/wait-for-dist.test.ts poll fast
const POLL_MS = Number(process.env.WAIT_FOR_DIST_POLL_MS ?? 5_000);
const DEADLINE_MS = 10 * 60_000;
// A healthy download takes about 20s; twice (runs 46947852907 and 47406879051) one went silent
const DOWNLOAD_MS = 2 * 60_000;
const actions = `${GITHUB_API_URL ?? 'https://api.github.com'}/repos/${GITHUB_REPOSITORY}/actions`;
const run = `${actions}/runs/${GITHUB_RUN_ID}`;

async function getJson(url) {
	const response = await fetch(url, {
		headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
		signal: AbortSignal.timeout(15_000),
	});
	if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
	return response.json();
}

// Unpacks from the very link GitHub just answered with. GitHub can list an artifact moments before
// every lookup finds it (run 50937474125), so checking here and downloading in a later step, which
// looks the artifact up again, failed when the second lookup lagged the first (run 52365753020)
async function unpack(artifact) {
	const link = await fetch(`${actions}/artifacts/${artifact.id}/zip`, {
		headers: { authorization: `Bearer ${GITHUB_TOKEN}` },
		redirect: 'manual',
		signal: AbortSignal.timeout(15_000),
	});
	if (link.status === 404) return false;
	if (link.status !== 302) throw new Error(`${ARTIFACT} download link: HTTP ${link.status}`);
	const file = await fetch(link.headers.get('location'), {
		signal: AbortSignal.timeout(DOWNLOAD_MS),
	});
	if (!file.ok) throw new Error(`${ARTIFACT} download: HTTP ${file.status}`);
	const tar = spawn('tar', ['-xf', '-'], { stdio: ['pipe', 'inherit', 'inherit'] });
	const [, [code]] = await Promise.all([
		pipeline(Readable.fromWeb(file.body), tar.stdin),
		once(tar, 'close'),
	]);
	if (code !== 0) throw new Error(`tar exited with ${code}`);
	return true;
}

const started = Date.now();
let apiFailures = 0;
while (Date.now() - started < DEADLINE_MS) {
	try {
		const { artifacts } = await getJson(`${run}/artifacts?name=${ARTIFACT}`);
		const dist = artifacts.find((artifact) => !artifact.expired);
		if (dist) {
			if (await unpack(dist)) {
				console.log(`${ARTIFACT} unpacked after ${Math.round((Date.now() - started) / 1000)}s`);
				process.exit(0);
			}
			console.log(`${ARTIFACT} is listed but can't be downloaded yet`);
		}
		const { jobs } = await getJson(`${run}/jobs?per_page=100`);
		const build = jobs.find((job) => job.name === BUILD_JOB);
		if (build?.status === 'completed' && build.conclusion !== 'success') {
			console.error(
				`${BUILD_JOB} finished with "${build.conclusion}" and uploaded no ${ARTIFACT}, so there is nothing to check`,
			);
			process.exit(1);
		}
		apiFailures = 0;
	} catch (error) {
		// GitHub's API returns an occasional 5xx while Actions is fine (scripts/wait-for-ci.sh)
		apiFailures += 1;
		console.warn(`Polling GitHub failed (${apiFailures} in a row): ${error.message}`);
		if (apiFailures >= 6) {
			console.error('GitHub API failed 6 polls in a row');
			process.exit(1);
		}
	}
	await new Promise((resolve) => setTimeout(resolve, POLL_MS));
}
console.error(`No ${ARTIFACT} artifact after ${DEADLINE_MS / 60_000} minutes`);
process.exit(1);
