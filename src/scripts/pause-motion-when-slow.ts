// Slow browsers get the always-on motion paused (DECISIONS.md, 2026-12-14). The boil and
// warble filters repaint every frame, and on a short CPU WebKit took 35-41 s to reach load
// (microsoft/playwright#44733). After load this watches the frame rate for a few seconds; when
// frames come too slowly it sets the Pause motion button's class. The flag lasts the tab's
// session, which BaseHead's inline script reads before paint, so the next pages start still and
// a machine that was only busy for a moment isn't paused forever. The button turns it back on.
import {
	MOTION_PAUSED_EVENT,
	PAUSED_CLASS,
	SLOW_STORAGE_KEY,
	isMotionPaused,
	showState,
} from './pause-motion';

const SAMPLE_MS = 3000;
// 50 ms a frame is 20 fps; iPhone Low Power Mode's 30 fps cap (33 ms) keeps its motion
const SLOW_FRAME_MS = 50;

/** The average gap, not the median: a slow page comes in bursts of quick frames between
 *  long stalls (38 frames in 3 s, median 16.7 ms, at 20x CPU throttling). One long task
 *  (a big image decoding) among 60 fps frames still averages under 50 ms. */
export function isSlowFrameRate(frameGaps: number[]): boolean {
	if (!frameGaps.length) return true;
	const total = frameGaps.reduce((sum, gap) => sum + gap, 0);
	return total / frameGaps.length > SLOW_FRAME_MS;
}

function readSlowFlag(): string | null {
	try {
		return sessionStorage.getItem(SLOW_STORAGE_KEY);
	} catch {
		return null; // Storage blocked: each page measures for itself
	}
}

function pauseForSlowness(): void {
	document.documentElement.classList.add(PAUSED_CLASS);
	try {
		sessionStorage.setItem(SLOW_STORAGE_KEY, '1');
	} catch {
		// Not remembered; this page still pauses
	}
	document
		.querySelectorAll<HTMLButtonElement>('button[data-pause-motion]')
		.forEach((button) => showState(button, true));
	document.dispatchEvent(new Event(MOTION_PAUSED_EVENT));
}

export function watchFrameRate(): void {
	// Not under automation (E2E, the Script Policy check, Pa11y): a busy CI runner averaged
	// under 20 fps and paused motion mid-test, so whether a test saw motion hung on the load
	if (
		navigator.webdriver ||
		isMotionPaused() ||
		matchMedia('(prefers-reduced-motion: reduce)').matches ||
		readSlowFlag() === 'resumed'
	)
		return;
	let gaps: number[] = [];
	let last = 0;
	let started = 0;
	// A hidden tab gets no frames; start the sample over when it's shown again
	const restart = () => {
		gaps = [];
		last = 0;
		started = 0;
	};
	document.addEventListener('visibilitychange', restart);
	// Only a window in front is sampled: Firefox slows frames in a window behind others
	// without hiding the page, and a fast Mac opened in the background was flagged slow,
	// which stopped every post's header video for the session (2026-12-16)
	// A prerendered page (BaseHead's speculation rules) has no focus and gets no 'focus'
	// event when it's shown, so it waits to be shown first
	const start = () => {
		if (document.prerendering) {
			document.addEventListener('prerenderingchange', start, { once: true });
			return;
		}
		if (document.hasFocus()) requestAnimationFrame(tick);
		else addEventListener('focus', start, { once: true });
	};
	const tick = (now: number) => {
		if (!document.hasFocus()) {
			restart();
			start();
			return;
		}
		if (last) gaps.push(now - last);
		else started = now;
		last = now;
		if (now - started < SAMPLE_MS) {
			requestAnimationFrame(tick);
			return;
		}
		document.removeEventListener('visibilitychange', restart);
		if (!isMotionPaused() && isSlowFrameRate(gaps)) pauseForSlowness();
	};
	// Loading itself drops frames on every machine, so the sample starts once it's done
	if (document.readyState === 'complete') start();
	else window.addEventListener('load', start, { once: true });
}
