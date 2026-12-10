import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// The reference Caddyfile matches the deployed provision template line for line
// (validate-caddyfile.sh), so this checks what production serves.
const caddyfile = readFileSync(resolve(import.meta.dirname, '..', 'Caddyfile'), 'utf-8');

/** Caddy's path matcher: an exact path, a `*suffix` or a `prefix*` */
function caddyPathMatches(pattern: string, path: string): boolean {
	if (pattern.startsWith('*')) return path.endsWith(pattern.slice(1));
	if (pattern.endsWith('*')) return path.startsWith(pattern.slice(0, -1));
	return path === pattern;
}

describe('Caddyfile', () => {
	// Caddy matches the request path, not the index.html it serves, so a matcher of
	// only `*.html /` left every /about/-style page without Cache-Control: browsers
	// then guess a freshness and can keep HTML whose hashed CSS a deploy deleted.
	it('sends the page cache headers on every page URL, directories included', () => {
		const patterns =
			caddyfile
				.match(/^\s*@html path (.+)$/m)?.[1]
				.trim()
				.split(/\s+/) ?? [];
		const uncovered = ['/', '/about/', '/blog/some-post/', '/404.html'].filter(
			(path) => !patterns.some((pattern) => caddyPathMatches(pattern, path)),
		);
		expect(uncovered).toEqual([]);
	});

	// The edge keeps pages through a homelab outage only if stale-if-error survives:
	// Cloudflare drops it next to no-cache, must-revalidate or s-maxage.
	it('lets Cloudflare serve cached pages while the origin is down', () => {
		const edge = caddyfile.match(/header @html Cloudflare-CDN-Cache-Control "([^"]+)"/)?.[1] ?? '';
		expect(edge).toMatch(/(^|, )max-age=[1-9]\d*/);
		expect(edge).toMatch(/stale-if-error=[1-9]\d*/);
		expect(edge).not.toMatch(/no-cache|no-store|must-revalidate|s-maxage|proxy-revalidate/);
	});

	// Modern Web Guidance, security: violations (and deprecation and crash reports, through the
	// endpoint named default) go somewhere, and Caddy takes them in rather than 404ing
	it('reports CSP violations to its own /reports endpoint', () => {
		const csp = caddyfile.match(/Content-Security-Policy "([^"]+)"/)?.[1] ?? '';
		expect(csp).toMatch(/(^|; )report-to default(;|$)/);
		expect(caddyfile).toContain('Reporting-Endpoints `default="/reports"`');
		expect(caddyfile).toMatch(/@reports \{\s*method POST\s*path \/reports\s*\}/);
		expect(caddyfile).toMatch(/handle @reports \{[\s\S]*?respond 204/);
	});
});
