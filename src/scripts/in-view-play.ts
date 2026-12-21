// Plays a video[data-autoplay-in-view] (the GIF stand-ins from rehype-gif-video,
// homepage loops, project clips) only while it is on screen, and pauses it when it
// scrolls away. With preload="none" nothing downloads until a clip is about to be
// seen, so a page with several clips doesn't pull them all on load. Reduced-motion
// users get a still clip. A clip the viewer paused from its controls stays paused,
// and nothing starts while the pause-motion button is on; when it's turned off,
// the clips on screen start. Inside a post's text, only one clip plays at a time: the
// one most in view, once it's mostly on screen, like the post's animated figures. The
// clips of one comparison (a .frame-pair) count as one: they start, pause and loop
// together, in step, since watching them side by side is the point (Joe, 2026-11-28).
import { HOVER_CONTROLS } from './clip-controls-on-hover';
import { mostlyInView } from './filter-animations';
import { DESKTOP_EMBED_QUERY } from './load-desktop-embeds';
import { MOTION_RESUMED_EVENT, isMotionPaused, isPausedOnlyForSlowness } from './pause-motion';
import { connectionHints, mayBoil } from '../utils/paper-hero-motion';

// A clip marked data-phone-still (a post's montage loops) only autoplays where a paper
// hero may boil: a wide screen, motion allowed, no Save-Data, no 2g/3g. Everywhere else
// its still (a poster, or the picture under a post's header clip) is what shows; the
// controls still play it on request.
const wideScreen = matchMedia(DESKTOP_EMBED_QUERY);
// A post's header video always plays on desktop (Joe, 2026-12-16): the slow-browser pause
// is for the boiling decoration, so only the Pause motion button holds it still there
function motionHolds(video: HTMLVideoElement): boolean {
	if (!isMotionPaused()) return false;
	return !(video.closest('.masthead-picture') && wideScreen.matches && isPausedOnlyForSlowness());
}
function mayAutoplay(video: HTMLVideoElement): boolean {
	if (!video.hasAttribute('data-phone-still')) return true;
	return mayBoil({
		reducedMotion: false,
		motionPaused: motionHolds(video),
		wideScreen: wideScreen.matches,
		...connectionHints(),
	});
}

const videos = document.querySelectorAll<HTMLVideoElement>('video[data-autoplay-in-view]');

// A clip hidden on phones or far down the page keeps its still in data-poster and gets
// it as it nears the screen: a poster attribute downloads at load, even on a hidden
// clip (ProjectCard). Under reduced motion too, where the still is all there is.
const lazyPosters = document.querySelectorAll<HTMLVideoElement>('video[data-poster]');
if (lazyPosters.length) {
	const posterObserver = new IntersectionObserver(
		(entries) => {
			for (const { target, isIntersecting } of entries) {
				if (!isIntersecting) continue;
				const video = target as HTMLVideoElement;
				posterObserver.unobserve(video);
				video.poster = video.dataset.poster!;
			}
		},
		{ rootMargin: '400px 0px' },
	);
	lazyPosters.forEach((video) => posterObserver.observe(video));
}
if (videos.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	const pausedByViewer = new WeakSet<HTMLVideoElement>();
	// A comparison's clips, or just this one
	const pairOf = (video: HTMLVideoElement): HTMLVideoElement[] => {
		const pair = video.closest('figure.frame-pair');
		return pair
			? [...pair.querySelectorAll<HTMLVideoElement>('video[data-autoplay-in-view]')]
			: [video];
	};
	// More than a few frames apart: snap the others to the first clip's time
	const alignTo = (lead: HTMLVideoElement, clips: HTMLVideoElement[]) => {
		for (const clip of clips)
			if (clip !== lead && Math.abs(clip.currentTime - lead.currentTime) > 0.15)
				clip.currentTime = lead.currentTime;
	};
	const onScreen = new Set<HTMLVideoElement>();
	const play = (video: HTMLVideoElement) => {
		if (!pausedByViewer.has(video) && !motionHolds(video) && mayAutoplay(video))
			video.play().catch(() => {}); // rejects when autoplay is blocked (iOS Low Power Mode) or a pause() cuts in; the frame stays still
	};
	const autoPause = (video: HTMLVideoElement) => {
		if (video.paused) return;
		video.dataset.autoPausing = '1';
		video.pause();
	};
	const observer = new IntersectionObserver(
		(entries) => {
			for (const { target, isIntersecting } of entries) {
				const video = target as HTMLVideoElement;
				if (isIntersecting) {
					onScreen.add(video);
					play(video);
				} else {
					onScreen.delete(video);
					autoPause(video);
				}
			}
		},
		{ rootMargin: '200px 0px' },
	);
	// A post's clips: two loops side by side split the reader's attention, and a 200px
	// head start plays the opening of a one-off clip before anyone can see it. So the
	// clip most in view plays, once it's mostly on screen, and the rest wait.
	const mostlyVisible = new Set<HTMLVideoElement>();
	// Most of it on screen wins; between two fully on screen, the one nearer the middle
	const rank = (video: HTMLVideoElement) => {
		const { top, bottom } = video.getBoundingClientRect();
		const whollyShown = top >= 0 && bottom <= innerHeight;
		const shown = whollyShown ? innerHeight : Math.min(bottom, innerHeight) - Math.max(top, 0);
		return shown - Math.abs((top + bottom) / 2 - innerHeight / 2);
	};
	const pickLeader = () => {
		const [leader] = [...mostlyVisible].sort((a, b) => rank(b) - rank(a));
		const leaders = leader ? pairOf(leader) : [];
		onScreen.forEach((video) => {
			if (video.closest('.prose') && !leaders.includes(video)) {
				onScreen.delete(video);
				autoPause(video);
			}
		});
		const starting = leaders.filter((video) => !onScreen.has(video));
		if (starting.length) {
			// Started together from the same point, so a comparison's clips stay in step
			if (leaders.length > 1) alignTo(leaders[0], leaders);
			starting.forEach((video) => {
				onScreen.add(video);
				play(video);
			});
		}
	};
	const postObserver = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				const video = entry.target as HTMLVideoElement;
				if (mostlyInView(entry)) mostlyVisible.add(video);
				else mostlyVisible.delete(video);
				// A clip started from its controls still stops once it's off screen
				if (!entry.isIntersecting) autoPause(video);
			}
			pickLeader();
		},
		{ threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
	);
	// Two clips both fully on screen cross no threshold as the page scrolls, so the
	// middle of the screen is checked once scrolling stops (each frame where scrollend
	// is missing) while more than one is in view
	if ('onscrollend' in window)
		addEventListener('scrollend', () => mostlyVisible.size > 1 && pickLeader());
	else {
		let pickQueued = false;
		addEventListener(
			'scroll',
			() => {
				if (mostlyVisible.size < 2 || pickQueued) return;
				pickQueued = true;
				requestAnimationFrame(() => {
					pickQueued = false;
					pickLeader();
				});
			},
			{ passive: true },
		);
	}
	videos.forEach((video) => {
		const pair = pairOf(video);
		video.addEventListener('pause', () => {
			if (video.dataset.autoPausing) delete video.dataset.autoPausing;
			// Only a clip with controls (maybe hidden until hover), on a visible page, can be paused by the viewer.
			// Any other pause is the browser's (hidden tab, display asleep), and counting
			// it as the viewer's froze the homepage montage for good. Pausing one clip of a
			// comparison pauses the others with it.
			else if (
				(video.controls || HOVER_CONTROLS in video.dataset) &&
				document.visibilityState === 'visible'
			)
				pair.forEach((clip) => {
					pausedByViewer.add(clip);
					autoPause(clip);
				});
		});
		video.addEventListener('play', () => {
			const resumedByViewer = pausedByViewer.has(video);
			pair.forEach((clip) => pausedByViewer.delete(clip));
			if (resumedByViewer && pair.length > 1) {
				alignTo(video, pair);
				pair.forEach((clip) => clip !== video && play(clip));
			}
		});
		// Loops drift a little each time round; the first clip of a comparison keeps the time
		if (pair.length > 1 && video === pair[0])
			video.addEventListener('timeupdate', () => {
				if (!video.paused)
					alignTo(
						video,
						pair.filter((clip) => !clip.paused),
					);
			});
		if (video.closest('.prose')) postObserver.observe(video);
		else observer.observe(video);
	});
	// Motion was paused when these scrolled in (perhaps on another page), so start them now
	document.addEventListener(MOTION_RESUMED_EVENT, () => onScreen.forEach((video) => play(video)));
	// The browser may pause clips while the tab is hidden and not start them again
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') onScreen.forEach((video) => play(video));
	});
}
