import { defineConfig, devices } from '@playwright/test';

// PORT lets a session run the suite next to another session's dev server on 4321
const port = Number(process.env.PORT ?? 4321);

export default defineConfig({
	testDir: './e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	// A test that passes only on retry fails the run, so flakes get fixed instead of hidden
	failOnFlakyTests: !!process.env.CI,
	// The CI runner has 4 cores; one worker left the job at 3 minutes on the deploy's critical path
	workers: process.env.CI ? 2 : undefined,
	// html alone printed nothing to the CI log; github annotates failures and flakes on the run
	reporter: process.env.CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'html',
	use: {
		baseURL: `http://127.0.0.1:${port}`,
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
	},
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
		// Joe reads the site in Firefox, where the halftone runs and text-wrap: pretty
		// doesn't: a hero that stopped 70px short only showed there. Layout specs run in both
		{
			name: 'firefox',
			use: { ...devices['Desktop Firefox'] },
			testMatch: [
				'charts.spec.ts',
				'consistency.spec.ts',
				'halftone.spec.ts',
				'masthead.spec.ts',
				'pages.spec.ts',
				'table-of-contents.spec.ts',
				'typography.spec.ts',
			],
		},
		// Safari drew scribbles differently from Chromium (a calc() it drops): their motion runs here too
		{
			name: 'webkit',
			use: { ...devices['Desktop Safari'] },
			testMatch: ['scribbles.spec.ts'],
		},
	],
	webServer: {
		// One address, not localhost: Astro listened on ::1 only, and Firefox now and then got
		// connection refused while the server was up, as if it had tried 127.0.0.1
		// --ignore-lock keeps it in the foreground: Astro 7 backgrounds `astro dev` when it
		// detects a coding agent, and Playwright would see the command exit
		command: `npm run dev -- --host 127.0.0.1 --port ${port} --ignore-lock`,
		url: `http://127.0.0.1:${port}`,
		// The dev toolbar adds its own h1s and buttons, which tests would count as the page's
		env: { ASTRO_E2E: '1' },
		// Each worktree serves its own build: reusing a server already on the port would test another checkout.
		reuseExistingServer: false,
		timeout: 120 * 1000,
	},
});
