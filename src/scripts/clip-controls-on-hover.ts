// A clip's controls show only while a pointer is over it, it has keyboard focus, or it
// was tapped, so the browser's control bar doesn't cover the subtitle burned into the
// bottom of its poster frame (Joe, 2026-11-30). The HTML keeps `controls`, so without
// JavaScript every clip still has them. in-view-play.ts reads data-hover-controls to
// know a pause came from the viewer while the controls happen to be hidden.
export const HOVER_CONTROLS = 'hoverControls';

function showControlsOnHover(video: HTMLVideoElement) {
	video.dataset[HOVER_CONTROLS] = '';
	video.controls = false;
	// Without controls a clip has no Tab stop; focusing it brings them back
	video.tabIndex = 0;
	const show = () => {
		video.controls = true;
	};
	const hide = () => {
		if (!video.matches(':hover') && document.activeElement !== video) video.controls = false;
	};
	video.addEventListener('pointerenter', show);
	video.addEventListener('focus', show);
	video.addEventListener('blur', hide);
	// A finger "leaves" as soon as it lifts, so only a mouse or pen hides them again; a
	// tapped clip keeps its controls (mobile browsers fade them while it plays)
	video.addEventListener('pointerleave', (event) => {
		if (event.pointerType !== 'touch') hide();
	});
}

document.querySelectorAll<HTMLVideoElement>('video[controls]').forEach(showControlsOnHover);
