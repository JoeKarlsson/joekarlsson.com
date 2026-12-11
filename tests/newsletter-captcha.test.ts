import { createHash, createHmac } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { solveListmonkCaptcha } from '../src/scripts/newsletter-captcha';

const url = 'https://newsletter.example/api/public/captcha/altcha';

// A challenge built the way listmonk 6.2's altcha-lib-go v1 builds one
function challengeV1(number: number) {
	const salt = 'a1b2c3d4e5f6?expires=1765500000';
	const challenge = createHash('sha256')
		.update(salt + number)
		.digest('hex');
	const signature = createHmac('sha256', 'test-only-key').update(challenge).digest('hex');
	return { algorithm: 'SHA-256', challenge, maxNumber: 5000, salt, signature };
}

afterEach(() => vi.unstubAllGlobals());

describe('solveListmonkCaptcha', () => {
	it('finds the number and sends back the v1 payload listmonk verifies', async () => {
		const served = challengeV1(1234);
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(JSON.stringify(served))),
		);
		const payload = JSON.parse(atob((await solveListmonkCaptcha(url))!));
		expect(payload).toEqual({
			algorithm: 'SHA-256',
			challenge: served.challenge,
			number: 1234,
			salt: served.salt,
			signature: served.signature,
		});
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

	it('names a v2 challenge instead of failing obscurely (listmonk 7)', async () => {
		const v2 = {
			parameters: { algorithm: 'SHA-256', nonce: 'x', salt: 'y', cost: 1 },
			signature: 'z',
		};
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response(JSON.stringify(v2))),
		);
		await expect(solveListmonkCaptcha(url)).rejects.toThrow("isn't v1 SHA-256");
	});
});
