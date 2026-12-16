import { readFileSync, readdirSync } from 'fs';
import { resolve, relative } from 'path';
import { describe, expect, it } from 'vitest';

// Joe, 2026-12-16: a LAN address in a post reads as his home network, example or not.
// Public copy writes <NAS IP> or [Roku IP] instead.
const root = resolve(import.meta.dirname, '..');

const PRIVATE_IPV4 =
	/\b(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.(?:\d{1,3}\b|x\b|\*)/g;

// A textbook CIDR example in an employer crosspost, not an address on Joe's network.
const ALLOWED = new Set([
	'src/content/blog/cloud-operations-playbook-part-06-visibility-first-governance-model.md: 10.8.0.0',
	'src/content/blog/cloud-operations-playbook-part-06-visibility-first-governance-model.md: 10.8.255.255',
]);

function filesUnder(dir: string, extensions: string[]): string[] {
	return readdirSync(resolve(root, dir), { recursive: true })
		.map(String)
		.filter((f) => extensions.some((ext) => f.endsWith(ext)))
		.map((f) => resolve(root, dir, f));
}

function findPrivateAddresses(path: string, text: string): string[] {
	const where = relative(root, path);
	return [...new Set(text.match(PRIVATE_IPV4) ?? [])]
		.map((ip) => `${where}: ${ip}`)
		.filter((hit) => !ALLOWED.has(hit));
}

describe('public copy has no private network addresses', () => {
	const files = [
		...filesUnder('src/content', ['.md', '.mdx']),
		...filesUnder('public/images', ['.svg']),
		...filesUnder('scripts/diagrams', ['.mjs']),
		resolve(root, 'src/data/projects.ts'),
	];

	it('finds a LAN address when one is there', () => {
		expect(
			findPrivateAddresses(
				resolve(root, 'x.md'),
				'mount 192.168.0.100:/data and 10.0.0.5 on 192.168.30.x',
			),
		).toEqual(['x.md: 192.168.0.100', 'x.md: 10.0.0.5', 'x.md: 192.168.30.x']);
		expect(
			findPrivateAddresses(resolve(root, 'x.md'), 'localhost 127.0.0.1, any 0.0.0.0, v1.2.3.4'),
		).toEqual([]);
	});

	it('no post, newsletter, project page or diagram names one', () => {
		// An SVG's path data is full of dotted numbers, so only its text and alt are read.
		const readable = (f: string) => {
			const text = readFileSync(f, 'utf8');
			return f.endsWith('.svg') ? text.replace(/<[^>]*>/g, ' ') : text;
		};
		const hits = files.flatMap((f) => findPrivateAddresses(f, readable(f)));
		expect(hits, 'Use a placeholder like <NAS IP> instead').toEqual([]);
	});
});
