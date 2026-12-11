// listmonk refuses signups without a solved ALTCHA proof of work when its bot check is on
// (Settings > Security). The signup form solves one in the background on submit, so readers
// see no widget. listmonk 6.2 sends SHA-based v2 challenges.
import { solveChallenge, sha, type Challenge } from 'altcha/lib';

/** The `altcha` form value for listmonk, or null when listmonk's bot check is off (404). */
export async function solveListmonkCaptcha(challengeUrl: string): Promise<string | null> {
	const res = await fetch(challengeUrl);
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`ALTCHA challenge from ${challengeUrl}: HTTP ${res.status}`);
	const challenge: Challenge = await res.json();
	const solution = await solveChallenge({ challenge, deriveKey: sha.deriveKey });
	if (!solution) throw new Error('ALTCHA challenge had no solution');
	return btoa(
		JSON.stringify({
			challenge: { parameters: challenge.parameters, signature: challenge.signature },
			solution,
		}),
	);
}
