/**
 * Generates public/joe-karlsson-resume.pdf from /resume-pdf/
 *
 * Usage: node scripts/generate-resume-pdf.mjs
 *
 * Needs RESUME_EMAIL in .env. Requires the dev or preview server to be running, OR pass a URL:
 *   BASE_URL=http://localhost:4321 node scripts/generate-resume-pdf.mjs
 */

import { chromium } from '@playwright/test';
import { execSync, spawn } from 'child_process';
import { existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const ENV_FILE = resolve(ROOT, '.env');
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

// The email goes into the PDF only: /resume-pdf/ is served on the site, and Joe doesn't want it there
const RESUME_EMAIL = process.env.RESUME_EMAIL;
if (!RESUME_EMAIL) {
	console.error('Set RESUME_EMAIL in .env: the PDF prints it into the contact block.');
	process.exit(1);
}

const BASE_URL = process.env.BASE_URL || 'http://localhost:4321';

const args = process.argv.slice(2);
const pageArg = args.indexOf('--page');
const outArg = args.indexOf('--out');
const PAGE = pageArg !== -1 ? args[pageArg + 1] : 'resume-pdf';
const FILENAME = outArg !== -1 ? args[outArg + 1] : 'joe-karlsson-resume.pdf';
const OUT = resolve(ROOT, 'public', FILENAME);

async function waitForServer(url, timeout = 15000) {
	const start = Date.now();
	while (Date.now() - start < timeout) {
		try {
			await fetch(url);
			return true;
		} catch {
			await new Promise((r) => setTimeout(r, 300));
		}
	}
	return false;
}

async function generate() {
	let server = null;
	let ownServer = false;

	const running = await waitForServer(BASE_URL, 1500);

	if (!running) {
		console.log('No server detected — building and starting preview...');
		execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
		server = spawn('npm', ['run', 'preview'], {
			cwd: ROOT,
			stdio: 'pipe',
			detached: false,
		});
		ownServer = true;
		const ready = await waitForServer(BASE_URL, 20000);
		if (!ready) {
			console.error('Preview server did not start in time.');
			process.exit(1);
		}
	}

	console.log(`Generating PDF from ${BASE_URL}/${PAGE}/ ...`);

	const browser = await chromium.launch();
	const page = await browser.newPage();

	const response = await page.goto(`${BASE_URL}/${PAGE}/`, { waitUntil: 'networkidle' });
	// Another project's server on the same port answers with its own 404, which printed fine
	if (!response?.ok()) {
		console.error(
			`${BASE_URL}/${PAGE}/ answered ${response?.status()}: is this repo's server on that port?`,
		);
		await browser.close();
		if (ownServer && server) server.kill();
		process.exit(1);
	}
	// The template is set in the site's web fonts; print only once they've loaded
	await page.evaluate(() => document.fonts.ready);
	const emailFilled = await page.evaluate((email) => {
		const slot = document.querySelector('[data-resume-email]');
		if (!slot) return false;
		slot.textContent = email;
		return true;
	}, RESUME_EMAIL);
	if (!emailFilled) {
		console.error(`${BASE_URL}/${PAGE}/ has no [data-resume-email] slot for the email.`);
		await browser.close();
		if (ownServer && server) server.kill();
		process.exit(1);
	}

	await page.pdf({
		path: OUT,
		format: 'Letter',
		printBackground: true,
		margin: { top: '0.5in', right: '0.6in', bottom: '0.5in', left: '0.6in' },
	});

	await browser.close();

	if (ownServer && server) {
		server.kill();
	}

	console.log(`✓ PDF saved to public/${FILENAME}`);
}

generate().catch((err) => {
	console.error(err);
	process.exit(1);
});
