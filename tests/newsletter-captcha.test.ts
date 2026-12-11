import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChallenge, sha, verifySolution } from 'altcha/lib';
import { solveListmonkCaptcha } from '../src/scripts/newsletter-captcha';

const secret = 'test-only-hmac-secret';
const url = 'https://newsletter.example/api/public/captcha/altcha';

afterEach(() => vi.unstubAllGlobals());

describe('solveListmonkCaptcha', () => {
	it('returns a payload that verifies against a listmonk-shaped challenge', async () => {
		// listmonk 6.2: SHA derive key, cost 1, counter up to the configured complexity
		const challenge = await createChallenge({
			algorithm: 'SHA-256',
			cost: 1,
			counter: 2000,
			deriveKey: sha.deriveKey,
			hmacSignatureSecret: secret,
		});
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(JSON.stringify(challenge))),
		);
		const payload = JSON.parse(atob((await solveListmonkCaptcha(url))!));
		const result = await verifySolution({
			challenge: payload.challenge,
			solution: payload.solution,
			deriveKey: sha.deriveKey,
			hmacSignatureSecret: secret,
		});
		expect(result.verified).toBe(true);
	});

	it('returns null when listmonk has the bot check off', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response('captcha not enabled', { status: 404 })),
		);
		expect(await solveListmonkCaptcha(url)).toBeNull();
	});

	it('throws on any other failure, so the form reports it', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response('down', { status: 502 })),
		);
		await expect(solveListmonkCaptcha(url)).rejects.toThrow('HTTP 502');
	});
});
