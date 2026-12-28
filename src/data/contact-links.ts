import { curlEveryString } from '../utils/curly-apostrophes.mjs';
// The accounts /contact/ lists, also read by llms.txt so both stay in step
import { SOCIAL_LINKS } from '../consts';

// The two ways to reach me, named by what you'd want to talk about
export const BEST = curlEveryString([
	{
		topic: 'Work & speaking',
		detail: 'About work or a speaking gig.',
		action: 'Message me on LinkedIn',
		label: 'LinkedIn',
		href: SOCIAL_LINKS.linkedin,
	},
	{
		topic: 'Weird projects',
		detail: 'Homelabs, databases or strange IoT.',
		action: 'Message me on Bluesky',
		label: 'Bluesky',
		href: SOCIAL_LINKS.bluesky,
	},
]);

// All personal accounts, ranked: where I post first, then the side places
// (Letterboxd gets a lot of use, but it's not why people come here), with the
// ones I've mostly left at the very bottom
export const SECTIONS = curlEveryString([
	{
		heading: 'Where I post',
		links: [
			{ label: 'LinkedIn', meta: 'Work, talks & AI agents', href: SOCIAL_LINKS.linkedin },
			{ label: 'Threads', meta: 'Builds in progress', href: SOCIAL_LINKS.threads },
			{ label: 'Bluesky', meta: 'Homelabs & databases', href: SOCIAL_LINKS.bluesky },
			{ label: 'YouTube', meta: 'Talks & tutorials', href: SOCIAL_LINKS.youtube },
			{ label: 'Instagram', meta: 'Photos', href: SOCIAL_LINKS.instagram },
			{ label: 'GitHub', meta: 'Code and side projects', href: SOCIAL_LINKS.github },
			{ label: 'Twitter/X', meta: 'Mostly cross-posts', href: SOCIAL_LINKS.twitter },
		],
	},
	{
		heading: 'Everywhere else',
		links: [
			{ label: 'Letterboxd', meta: 'Film reviews', href: SOCIAL_LINKS.letterboxd },
			{ label: 'Plex', meta: "What I'm watching", href: SOCIAL_LINKS.plex },
			{ label: 'TikTok', meta: 'Short videos', href: SOCIAL_LINKS.tiktok },
			{ label: 'Reddit', meta: 'Lurking & commenting', href: SOCIAL_LINKS.reddit },
			{ label: 'Last.fm', meta: "What I'm listening to", href: SOCIAL_LINKS.lastfm },
			{ label: 'Twitch', meta: 'Old live-coding streams', href: SOCIAL_LINKS.twitch },
		],
	},
]);
