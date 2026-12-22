import { spawn } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';

// A stand-in for GitHub's API: each poll of the artifacts and jobs endpoints gets the next
// answer from its list (the last one repeats), so a test can play out a Build in progress.
// `downloads` are the status codes for the artifact's download link.
function fakeGitHub({
	artifacts,
	buildJobs,
	downloads = [302],
}: {
	artifacts: unknown[][];
	buildJobs: unknown[];
	downloads?: number[];
}) {
	let downloadPolls = 0;
	let artifactPolls = 0;
	let jobPolls = 0;
	const server = createServer((request, response) => {
		response.setHeader('content-type', 'application/json');
		if (request.url?.endsWith('/actions/artifacts/7/zip')) {
			response.statusCode = downloads[Math.min(downloadPolls++, downloads.length - 1)];
			if (response.statusCode === 302)
				response.setHeader('location', 'http://127.0.0.1:1/dist.zip');
			response.end();
		} else if (request.url?.includes('/artifacts')) {
			const answer = artifacts[Math.min(artifactPolls++, artifacts.length - 1)];
			response.end(JSON.stringify({ artifacts: answer }));
		} else if (request.url?.includes('/jobs')) {
			const answer = buildJobs[Math.min(jobPolls++, buildJobs.length - 1)];
			response.end(JSON.stringify({ jobs: [answer] }));
		} else {
			response.statusCode = 404;
			response.end('{}');
		}
	});
	servers.push(server);
	return new Promise<string>((resolve) =>
		server.listen(0, '127.0.0.1', () =>
			resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`),
		),
	);
}

function waitForDist(apiUrl: string) {
	return new Promise<{ status: number | null; output: string }>((resolve) => {
		const child = spawn('node', ['scripts/ci/wait-for-dist.mjs'], {
			env: {
				...process.env,
				GITHUB_API_URL: apiUrl,
				GITHUB_REPOSITORY: 'owner/repo',
				GITHUB_RUN_ID: '1',
				GITHUB_TOKEN: 'test',
				WAIT_FOR_DIST_POLL_MS: '10',
			},
		});
		let output = '';
		child.stdout.on('data', (chunk) => (output += chunk));
		child.stderr.on('data', (chunk) => (output += chunk));
		child.on('close', (status) => resolve({ status, output }));
	});
}

const servers: Server[] = [];
afterEach(() => servers.splice(0).forEach((server) => server.close()));

const building = { name: 'Build', status: 'in_progress', conclusion: null };

describe('wait-for-dist.mjs', () => {
	it('waits while Build runs, then succeeds once dist is uploaded', async () => {
		const api = await fakeGitHub({
			artifacts: [[], [], [{ id: 7, name: 'dist', expired: false }]],
			buildJobs: [building],
		});
		const result = await waitForDist(api);
		expect(result.status).toBe(0);
		expect(result.output).toContain('dist is ready');
	});

	it("keeps waiting while dist is listed but can't be downloaded yet", async () => {
		const api = await fakeGitHub({
			artifacts: [[{ id: 7, name: 'dist', expired: false }]],
			buildJobs: [building],
			downloads: [404, 404, 302],
		});
		const result = await waitForDist(api);
		expect(result.status).toBe(0);
		expect(result.output.match(/can't be downloaded yet/g)).toHaveLength(2);
		expect(result.output).toContain('dist is ready');
	});

	it('fails at once when Build fails, instead of waiting out its deadline', async () => {
		const api = await fakeGitHub({
			artifacts: [[]],
			buildJobs: [building, { name: 'Build', status: 'completed', conclusion: 'failure' }],
		});
		const result = await waitForDist(api);
		expect(result.status).toBe(1);
		expect(result.output).toContain('Build finished with "failure"');
	});
});
