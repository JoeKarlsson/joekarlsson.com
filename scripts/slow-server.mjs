// Serves a built dist/ like a phone on a mobile network: every request waits one
// round trip before the first byte, and the body arrives in 14 KB flights, one per
// round trip, capped at the link's bandwidth. Brotli like Cloudflare.
// For scripts/measure-wait.mjs.
// Usage: node scripts/slow-server.mjs <dist> <port> [rttMs=100] [kbps=1600]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const [dist, port, rttArg, kbpsArg] = process.argv.slice(2);
const RTT = Number(rttArg ?? 100);
const BYTES_PER_MS = (Number(kbpsArg ?? 1600) * 1000) / 8 / 1000;
const FLIGHT = 14 * 1024;
const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css',
	'.js': 'text/javascript',
	'.mjs': 'text/javascript',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.woff2': 'font/woff2',
	'.mp4': 'video/mp4',
	'.webm': 'video/webm',
	'.xml': 'application/xml',
	'.txt': 'text/plain',
	'.ico': 'image/x-icon',
	'.gif': 'image/gif',
};
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.xml', '.txt']);
const brCache = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const root = path.resolve(dist);

function resolveFile(urlPath) {
	const asked = path.resolve(root, '.' + decodeURIComponent(urlPath.split('?')[0]));
	// Each candidate is normalized and checked right before it is read, so a ../ path
	// can't reach files outside the site (and CodeQL sees the check guard the read)
	for (const candidate of [path.join(asked, 'index.html'), asked, asked + '.html']) {
		const file = path.resolve(candidate);
		if (!file.startsWith(root + path.sep)) continue;
		if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
	}
	return null;
}

http
	.createServer(async (req, res) => {
		await sleep(RTT);
		const file = resolveFile(req.url);
		if (!file) {
			res.writeHead(404);
			res.end();
			return;
		}
		const ext = path.extname(file);
		let body = fs.readFileSync(file);
		const headers = {
			'content-type': TYPES[ext] ?? 'application/octet-stream',
			'cache-control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
		};
		if (COMPRESSIBLE.has(ext) && /\bbr\b/.test(req.headers['accept-encoding'] ?? '')) {
			// Keyed by modification time too, so an edited file isn't served from the old copy
			const key = `${file}@${fs.statSync(file).mtimeMs}`;
			if (!brCache.has(key)) brCache.set(key, zlib.brotliCompressSync(body));
			body = brCache.get(key);
			headers['content-encoding'] = 'br';
		}
		headers['content-length'] = body.length;
		res.writeHead(200, headers);
		// TCP slow start: the first flight is ~14 KB and each round trip doubles it
		let flight = FLIGHT;
		for (let i = 0; i < body.length; i += flight, flight *= 2) {
			const chunk = body.subarray(i, i + flight);
			if (!res.write(chunk)) await new Promise((r) => res.once('drain', r));
			if (i + flight < body.length) await sleep(Math.max(RTT, chunk.length / BYTES_PER_MS));
		}
		res.end();
	})
	.listen(Number(port), '127.0.0.1', () => console.log(`slow server on ${port} rtt=${RTT}ms`));
