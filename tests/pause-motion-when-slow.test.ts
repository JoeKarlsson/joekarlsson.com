// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PAUSED_CLASS, SLOW_STORAGE_KEY, initPauseMotion } from '../src/scripts/pause-motion';
import { isSlowFrameRate, watchFrameRate } from '../src/scripts/pause-motion-when-slow';

describe('isSlowFrameRate', () => {
	it('keeps motion at 60 fps and at the 30 fps Low Power Mode cap', () => {
		expect(isSlowFrameRate(Array(180).fill(16.7))).toBe(false);
		expect(isSlowFrameRate(Array(90).fill(33.3))).toBe(false);
	});
	it('ignores one long task among quick frames', () => {
		expect(isSlowFrameRate([...Array(100).fill(16.7), 1500])).toBe(false);
	});
	it('pauses under 20 fps, and when almost no frames came at all', () => {
		expect(isSlowFrameRate(Array(30).fill(100))).toBe(true);
		expect(isSlowFrameRate([1500, 1500])).toBe(true);
		// Quick bursts between long stalls, as at 20x CPU throttling: median 16.7 ms, 38 frames in 3 s
		expect(isSlowFrameRate([...Array(30).fill(16.7), ...Array(8).fill(312)])).toBe(true);
	});
});

describe('watchFrameRate', () => {
	let button: HTMLButtonElement;
	// Runs the frames watchFrameRate asks for, each gapMs after the last
	function runFrames(gapMs: number) {
		let now = 1000;
		vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
			now += gapMs;
			queueMicrotask(() => callback(now));
			return 0;
		});
	}

	beforeEach(() => {
		document.documentElement.className = '';
		sessionStorage.clear();
		localStorage.clear();
		document.body.innerHTML = '<button data-pause-motion aria-pressed="false"></button>';
		button = document.querySelector('button')!;
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
	});
	afterEach(() => vi.unstubAllGlobals());

	it('pauses a slow browser for the session and shows the button pressed', async () => {
		runFrames(120);
		watchFrameRate();
		await vi.waitFor(() => expect(document.documentElement.classList).toContain(PAUSED_CLASS));
		expect(sessionStorage.getItem(SLOW_STORAGE_KEY)).toBe('1');
		expect(button.getAttribute('aria-pressed')).toBe('true');
	});

	it('leaves a quick browser moving', async () => {
		runFrames(16.7);
		watchFrameRate();
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(document.documentElement.classList).not.toContain(PAUSED_CLASS);
		expect(sessionStorage.getItem(SLOW_STORAGE_KEY)).toBeNull();
	});

	it("doesn't judge a window that isn't in front, where Firefox slows frames", async () => {
		vi.spyOn(document, 'hasFocus').mockReturnValue(false);
		runFrames(120);
		watchFrameRate();
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(document.documentElement.classList).not.toContain(PAUSED_CLASS);
		expect(sessionStorage.getItem(SLOW_STORAGE_KEY)).toBeNull();
		vi.restoreAllMocks();
	});

	it('leaves motion alone in a browser driven by automation, however slow', async () => {
		vi.stubGlobal('navigator', { ...navigator, webdriver: true });
		runFrames(120);
		watchFrameRate();
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(document.documentElement.classList).not.toContain(PAUSED_CLASS);
	});

	it("doesn't pause again once the viewer resumes with the button", async () => {
		initPauseMotion(button);
		runFrames(120);
		watchFrameRate();
		await vi.waitFor(() => expect(document.documentElement.classList).toContain(PAUSED_CLASS));
		button.click();
		expect(document.documentElement.classList).not.toContain(PAUSED_CLASS);
		expect(sessionStorage.getItem(SLOW_STORAGE_KEY)).toBe('resumed');
		watchFrameRate();
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(document.documentElement.classList).not.toContain(PAUSED_CLASS);
	});
});
