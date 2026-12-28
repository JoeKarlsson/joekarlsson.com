export const SITE_TITLE = 'Joe Karlsson';
export const DEFAULT_HERO_IMAGE = '/images/og-default-pink-signed.webp';
export const SITE_DESCRIPTION =
	"Technology is better when it's weird and it's yours. I write about AI and homelabs, and everything I write about runs in my house.";
export const SITE_URL = 'https://www.joekarlsson.com';

export const SOCIAL_LINKS = {
	github: 'https://github.com/JoeKarlsson',
	linkedin: 'https://www.linkedin.com/in/joekarlsson/',
	youtube: 'https://www.youtube.com/joekarlsson',
	bluesky: 'https://bsky.app/profile/joekarlsson.com',
	threads: 'https://www.threads.net/@joekarlsson',
	instagram: 'https://www.instagram.com/joekarlsson/',
	tiktok: 'https://www.tiktok.com/@joekarlsson',
	twitter: 'https://twitter.com/JoeKarlsson1',
	twitch: 'https://www.twitch.tv/joe_karlsson',
	lastfm: 'https://www.last.fm/user/Hells_Satans',
	letterboxd: 'https://letterboxd.com/joekarlsson/',
	plex: 'https://watch.plex.tv/u/joekarlsson',
	reddit: 'https://www.reddit.com/user/joekarlsson',
	medium: 'https://medium.com/@joekarlsson',
	npm: 'https://www.npmjs.com/~joekarlsson',
	keybase: 'https://keybase.io/joekarlsson',
	orcid: 'https://orcid.org/0009-0005-8048-9559',
	facebook: 'https://www.facebook.com/joe.karlsson13',
};

// Self-hosted listmonk. The list UUID is public: it is what the signup
// form posts, and listmonk only accepts it because the list is public.
export const NEWSLETTER = {
	name: 'Works on My Machine',
	subscribeAction: 'https://newsletter.joekarlsson.com/subscription/form',
	captchaChallenge: 'https://newsletter.joekarlsson.com/api/public/captcha/altcha',
	listUuid: '3345d879-e533-438c-8d78-58c274001fd0',
};

// `also`: pages with no nav item of their own, which count as this one's (its link
// shows as current there, and they link back to it)
export const NAV_LINKS: { href: string; label: string; also?: string[] }[] = [
	{ href: '/blog/', label: 'Blog', also: ['/papers/'] },
	{ href: '/about/', label: 'About', also: ['/resume/', '/talks/', '/featured/'] },
	{ href: '/work/', label: 'Works' },
	{ href: '/uses/', label: 'Uses' },
	{ href: '/contact/', label: 'Contact' },
];

// The nav's last link: the newsletter, asked for by what you do with it
export const SUBSCRIBE_LINK = { href: '/newsletter/', label: 'Subscribe' };

// The footer sets the sections the nav leaves out big, over a small line of the nav's own
export const FOOTER_SECTIONS = [
	{ href: '/reviews/', label: 'Reviews' },
	{ href: '/art/', label: 'Art' },
	{ href: '/talks/', label: 'Talks' },
	{ href: '/featured/', label: 'Featured' },
	{ href: '/resume/', label: 'Resume' },
];

export const FOOTER_LINKS = [
	{ href: '/blog/', label: 'Blog' },
	{ href: '/about/', label: 'About' },
	{ href: '/work/', label: 'Works' },
	{ href: '/newsletter/', label: 'Newsletter' },
	{ href: '/uses/', label: 'Uses' },
	{ href: '/contact/', label: 'Contact' },
];
