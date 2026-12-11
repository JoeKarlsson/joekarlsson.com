// listmonk refuses signups without a solved ALTCHA proof of work when its bot check is on
// (Settings > Security). The signup form solves one in the background on submit, so readers
// see no widget. listmonk 6.2 serves ALTCHA v1 challenges: find the number n up to `maxNumber`
// whose SHA-256 of salt + n is `challenge`.

interface ChallengeV1 {
	algorithm: string;
	challenge: string;
	maxNumber: number;
	salt: string;
	signature: string;
}

async function sha256Hex(text: string): Promise<string> {
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
	return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** The `altcha` form value for listmonk, or null when listmonk's bot check is off (404). */
export async function solveListmonkCaptcha(challengeUrl: string): Promise<string | null> {
	const res = await fetch(challengeUrl);
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`ALTCHA challenge from ${challengeUrl}: HTTP ${res.status}`);
	const c: ChallengeV1 = await res.json();
	// listmonk 7 moves to ALTCHA v2 (a `parameters` object): this solver needs updating then
	if (c.algorithm !== 'SHA-256' || typeof c.challenge !== 'string') {
		throw new Error(`ALTCHA challenge isn't v1 SHA-256: ${JSON.stringify(c).slice(0, 120)}`);
	}
	for (let number = 0; number <= c.maxNumber; number++) {
		if ((await sha256Hex(c.salt + number)) === c.challenge) {
			const { algorithm, challenge, salt, signature } = c;
			return btoa(JSON.stringify({ algorithm, challenge, number, salt, signature }));
		}
	}
	throw new Error(`ALTCHA challenge had no solution up to ${c.maxNumber}`);
}
