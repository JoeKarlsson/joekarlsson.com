/**
 * The newsletter signup form as HAST, the one markup every form on the site renders from:
 * NewsletterSignup.astro (end of post, footer, newsletter page) and the mid-post strip
 * (rehype-newsletter-middle.mjs). NewsletterSignup.astro's script needs every field here; a
 * hand-kept copy in the strip lacked the `altcha` input from 2026-12-11, so its submit threw and
 * the reader sat on "Subscribing…".
 *
 * Posts straight to self-hosted listmonk, which double opt-ins the address and shows its own
 * "check your email" page. The submit script first fetches and solves listmonk's bot-check
 * challenge (CSP connect-src allows newsletter.joekarlsson.com for it); without JavaScript the
 * form still posts and listmonk refuses it while the bot check is on.
 */
import { NEWSLETTER } from '../consts.ts';

const el = (tagName, properties, children = []) => ({
	type: /** @type {const} */ ('element'),
	tagName,
	properties,
	children,
});

/**
 * @param {string} location Plausible's `location` prop, to compare where signups come from.
 *   'footer' sits on pink, so its form is solid black; 'post-middle' is the one-row strip with a
 *   visually hidden label; elsewhere it sits on the dark page.
 */
export function newsletterForm(location) {
	const inputId = `newsletter-email-${location}`;
	const isFooter = location === 'footer';
	const isStrip = location === 'post-middle';
	return el(
		'form',
		{
			method: 'post',
			action: NEWSLETTER.subscribeAction,
			className: [
				'newsletter-signup',
				'flex',
				...(isFooter ? ['md:max-w-[calc(var(--echo-size)*8.83)]'] : ['max-w-[520px]']),
				'flex-col',
				'gap-2',
				'sm:flex-row',
				...(isStrip ? [] : ['sm:flex-wrap']),
				...(isFooter ? ['mt-5'] : []),
			],
			dataLocation: location,
		},
		[
			el('input', { type: 'hidden', name: 'l', value: NEWSLETTER.listUuid }),
			// listmonk's bot check: the submit script fills in a solved proof of work
			el('input', { type: 'hidden', name: 'altcha', value: '' }),
			// Honeypot: listmonk rejects the submission if this is filled in
			el('input', {
				type: 'text',
				name: 'nonce',
				value: '',
				tabIndex: -1,
				autoComplete: 'off',
				ariaHidden: 'true',
				className: ['hidden'],
			}),
			el(
				'label',
				{
					htmlFor: inputId,
					className: isStrip ? ['sr-only'] : ['w-full', 'text-sm', 'font-semibold'],
				},
				[{ type: 'text', value: 'Email address' }],
			),
			el('input', {
				id: inputId,
				type: 'email',
				name: 'email',
				required: true,
				autoComplete: 'email',
				autoCapitalize: 'none',
				autoCorrect: 'off',
				spellCheck: 'false',
				placeholder: 'you@example.com',
				// The spine's form is a popover, which gives this the focus as it opens
				...(location === 'spine' && { autoFocus: true }),
				className: [
					'min-w-0',
					'flex-1',
					...(isStrip ? ['rounded-md'] : []),
					'px-4',
					'py-3',
					// The footer's field and button are the stack's sixth line: the field its outline,
					// the button its filled-in word
					...(isFooter
						? [
								'border-[3px]',
								'border-ink',
								'text-xl',
								'font-semibold',
								'text-ink',
								'placeholder-ink/70',
								'focus-visible:outline-ink',
								'md:px-6',
								'md:text-[clamp(1.5rem,2.6vw,2.5rem)]',
							]
						: [
								'bg-ink',
								'text-base',
								'text-paper',
								'placeholder-muted',
								'border',
								'border-muted',
								'transition-colors',
								'focus:border-pink',
							]),
				],
			}),
			el(
				'button',
				{
					type: 'submit',
					className: [
						'sticker',
						'cursor-pointer',
						'rounded-md',
						'border',
						'border-transparent',
						...(isFooter
							? [
									'md:min-w-[6.6em]',
									'bg-ink',
									'px-6',
									'py-4',
									'font-display',
									'text-3xl',
									'leading-none',
									'text-pink',
									'uppercase',
									'hover:text-paper',
									'md:px-[0.5em]',
									'md:py-[0.35em]',
									'md:text-[clamp(2.25rem,4.4vw,4.5rem)]',
								]
							: [
									'min-w-[8.5em]',
									'px-[17px]',
									'py-[11px]',
									'font-semibold',
									'bg-pink',
									'text-ink',
									'hover:bg-paper',
								]),
					],
				},
				[{ type: 'text', value: 'Subscribe' }],
			),
		],
	);
}
