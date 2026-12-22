// Waits in CI until this run's Build job has uploaded the `dist` artifact, so a job that checks the
// built site can start with the run and do its setup (container, checkout, npm ci, browsers)
// while Build builds. With `needs: build` that setup, about 50s a job, came after the build, on the
// path every deploy waits on. Fails at once if Build fails, and after 10 minutes without dist.
// Needs GITHUB_TOKEN with actions: read. Usage: node scripts/ci/wait-for-dist.mjs
const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_TOKEN } = process.env;
for (const [name, value] of Object.entries({ GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_TOKEN })) {
	if (!value) throw new Error(`${name} is not set; this script runs in GitHub Actions`);
}
const ARTIFACT = 'dist';
const BUILD_JOB = 'Build';
// WAIT_FOR_DIST_POLL_MS lets tests/wait-for-dist.test.ts poll fast
const POLL_MS = Number(process.env.WAIT_FOR_DIST_POLL_MS ?? 5_000);
const DEADLINE_MS = 10 * 60_000;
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

// GitHub can list an artifact moments before it can serve it: run 50937474125's Pa11y job asked for
// dist 2 seconds after the upload and got "No artifacts found for ID". The download steps in ci.yml
// pass github-token so they use this same endpoint; without it they ask GitHub's internal artifact
// service, which this check says nothing about
async function canDownload(artifact) {
	const response = await fetch(`${actions}/artifacts/${artifact.id}/zip`, {
		headers: { authorization: `Bearer ${GITHUB_TOKEN}` },
		redirect: 'manual',
		signal: AbortSignal.timeout(15_000),
	});
	if (response.status === 302) return true;
	if (response.status === 404) return false;
	throw new Error(`${ARTIFACT} download link: HTTP ${response.status}`);
}

const started = Date.now();
let apiFailures = 0;
while (Date.now() - started < DEADLINE_MS) {
	try {
		const { artifacts } = await getJson(`${run}/artifacts?name=${ARTIFACT}`);
		const dist = artifacts.find((artifact) => !artifact.expired);
		if (dist) {
			if (await canDownload(dist)) {
				console.log(`${ARTIFACT} is ready after ${Math.round((Date.now() - started) / 1000)}s`);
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
