// Imports Joe's Letterboxd reviews into src/content/reviews/ (one Markdown file per review)
// with the film's poster and backdrop in public/images/reviews/<slug>/.
//
//   node scripts/update-reviews.mjs                       new reviews from the RSS feed
//   node scripts/update-reviews.mjs --export reviews.csv  backfill from a Letterboxd export
//
// A review already imported is never touched, so Joe's later edits on the site stay, except
// that one missing a backdrop gets it once a source has one. letterboxd.com gives the RSS feed
// or export for the text, rating and dates, and the film's own page for its poster, backdrop,
// director and the details /reviews/stats/ counts (runtime, cast, countries, language,
// studios, Letterboxd's average); TMDB and Plex's metadata service stand in for a missing
// backdrop (findBackdrop, keys in .env).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { format, resolveConfig } from 'prettier';
import sharp from 'sharp';
// 159 + the "…" truncateAtWord adds = the 160 characters search results show
import { truncateAtWord } from './now-feed-parsing.mjs';
import { parseReviewUrl } from '../src/utils/letterboxd-url.mjs';
import { syncDiaryFromRss } from './letterboxd-diary.mjs';
import { linkBechdel } from './link-bechdel.mjs';

// TMDB_API_KEY and PLEX_TOKEN for the backdrop fallbacks (findBackdrop)
if (existsSync('.env')) loadEnvFile('.env');

const USER = 'joekarlsson';
const CONTENT = 'src/content/reviews';
const IMAGES = 'public/images/reviews';
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (joekarlsson.com review import)' };

export const decode = (s) =>
	s
		.replace(/&#0?39;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&');

async function get(url) {
	const res = await fetch(url, { headers: HEADERS });
	if (!res.ok) throw new Error(`${res.status} for ${url}`);
	return res;
}

/** Site slug, mirroring Letterboxd's: /film/zodiac/ -> zodiac, /film/zodiac/1/ -> zodiac-1 */
export function slugFromReviewUrl(url) {
	const { film, index } = parseReviewUrl(url);
	return index ? `${film}-${index}` : film;
}

/** One HTML tag -> its Markdown */
function tagToMarkdown(tag) {
	if (/^<br\s*\/?>$/.test(tag)) return '  \n';
	if (/^<\/?(?:i|em)>$/.test(tag)) return '*';
	if (/^<\/?(?:b|strong)>$/.test(tag)) return '**';
	return '';
}

/** Letterboxd's review HTML (RSS description or export) -> Markdown paragraphs */
export function reviewToMarkdown(htmlText) {
	const paragraphs = htmlText.includes('<p>')
		? [...htmlText.matchAll(/<p>([\s\S]*?)<\/p>/g)]
				.map((m) => m[1])
				// The poster, and the notice Letterboxd adds when the spoiler box is ticked
				.filter(
					(p) =>
						!p.includes('<img') &&
						!/^(<\/?em>)*This review may contain spoilers\.(<\/?em>)*$/.test(p.trim()),
				)
		: htmlText.split(/\n\s*\n/);
	return (
		paragraphs
			// The links that close a review on Letterboxd; one of them points back to this site
			.filter((p) => !/^\s*(<(b|strong)>)?More from me/.test(p))
			.map((p) =>
				decode(
					p
						// Odd parts are the tags. Split, not replace: CodeQL flags any tag-stripping replace
						.split(/(<[^>]+>)/)
						.map((part, i) => (i % 2 ? tagToMarkdown(part) : part))
						.join(''),
				)
					// Decoded text is Markdown, which renders raw HTML: an escaped tag stays text
					.replace(/</g, '&lt;')
					.trim(),
			)
			.filter(Boolean)
			.join('\n\n')
	);
}

/** Rating 0.5-5 -> "★★★½" */
export const stars = (rating) =>
	rating ? '★'.repeat(Math.floor(rating)) + (rating % 1 ? '½' : '') : '';

const yamlString = (s) => `'${String(s).replace(/'/g, "''")}'`;

export async function filmDetails(filmSlug) {
	const html = await (await get(`https://letterboxd.com/film/${filmSlug}/`)).text();
	const ld = JSON.parse(
		html.match(
			/<script type="application\/ld\+json">\s*(?:\/\*.*?\*\/)?\s*([\s\S]*?)\s*(?:\/\*.*?\*\/)?\s*<\/script>/,
		)[1],
	);
	return {
		poster: ld.image,
		backdrop: decode(html.match(/data-backdrop="([^"]+)"/)?.[1] ?? '') || undefined,
		tmdbId: html.match(/data-tmdb-id="(\d+)"/)?.[1],
		tmdbType: html.match(/data-tmdb-type="(\w+)"/)?.[1] ?? 'movie',
		director: (ld.director || []).map((d) => d.name).join(', '),
		genres: ld.genre || [],
		...filmStats(ld, html),
	};
}

/** The biggest backdrop in a TMDB images response, preferring ones with no text on them */
export function bestTmdbBackdrop(images) {
	const backdrops = [...(images?.backdrops ?? [])].sort(
		(a, b) => (a.iso_639_1 ? 1 : 0) - (b.iso_639_1 ? 1 : 0) || b.width - a.width,
	);
	return backdrops[0] && `https://image.tmdb.org/t/p/original${backdrops[0].file_path}`;
}

/** The film's background art from Plex's metadata service, matched on its TMDB id */
export function plexBackground(matches) {
	const film = matches?.MediaContainer?.Metadata?.[0];
	return film?.Image?.find((image) => image.type === 'background')?.url ?? film?.art;
}

/**
 * A backdrop for the share card and masthead: Letterboxd's, else TMDB's, else Plex's.
 * Letterboxd and TMDB have none for a TV movie that aired days ago, while Plex's metadata
 * service already carries its key art (Joe, 2026-12-02: Holiday Ever After shared the
 * generic pink card). Each fallback needs its key in .env and is skipped without it.
 */
export async function findBackdrop(film) {
	if (film.backdrop) return { url: film.backdrop, source: 'Letterboxd' };
	if (!film.tmdbId) return undefined;
	if (process.env.TMDB_API_KEY) {
		const path = `/3/${film.tmdbType}/${film.tmdbId}/images`;
		const response = await fetch(
			`https://api.themoviedb.org${path}?api_key=${process.env.TMDB_API_KEY}`,
		);
		// 404: TMDB doesn't know the id (Letterboxd files Fishing with John, a TV series, under a
		// movie id), so Plex gets a turn. The key rides in the query string, so errors name the path
		if (!response.ok && response.status !== 404) {
			throw new Error(`TMDB ${response.status} for ${path}`);
		}
		const backdrop = response.ok && bestTmdbBackdrop(await response.json());
		if (backdrop) return { url: backdrop, source: 'TMDB' };
	}
	if (process.env.PLEX_TOKEN) {
		const type = film.tmdbType === 'tv' ? 2 : 1;
		const response = await fetch(
			`https://metadata.provider.plex.tv/library/metadata/matches?type=${type}&guid=tmdb://${film.tmdbId}`,
			{ headers: { 'X-Plex-Token': process.env.PLEX_TOKEN, Accept: 'application/json' } },
		);
		if (!response.ok) throw new Error(`Plex metadata ${response.status} for tmdb://${film.tmdbId}`);
		const backdrop = plexBackground(await response.json());
		if (backdrop) return { url: backdrop, source: 'Plex' };
	}
	return undefined;
}

/** The stats page's details from a film page's JSON-LD: "PT2H37M" -> 157 minutes, the
 * top-billed six (Letterboxd's own cast stat), and the primary language's display name */
export function filmStats(ld, html) {
	const [, h = 0, m = 0] = (ld.duration ?? '').match(/PT(?:(\d+)H)?(?:(\d+)M)?/) ?? [];
	return {
		runtime: Number(h) * 60 + Number(m) || undefined,
		cast: (ld.actor || []).slice(0, 6).map((a) => a.name),
		countries: (ld.countryOfOrigin || []).map((c) => c.name),
		language:
			decode(html.match(/href="\/films\/language\/[^"]+"[^>]*>([^<]+)</)?.[1] ?? '') || undefined,
		studios: (ld.productionCompany || []).map((c) => c.name),
		letterboxdAverage: ld.aggregateRating?.ratingValue,
	};
}

/** filmStats as front matter lines, in the order the backfill wrote them */
export function filmStatsFront(film) {
	const list = (xs) => `[${xs.map(yamlString).join(', ')}]`;
	return [
		film.runtime ? `runtime: ${film.runtime}` : null,
		film.cast?.length ? `cast: ${list(film.cast)}` : null,
		film.countries?.length ? `countries: ${list(film.countries)}` : null,
		film.language ? `language: ${yamlString(film.language)}` : null,
		film.studios?.length ? `studios: ${list(film.studios)}` : null,
		film.letterboxdAverage ? `letterboxdAverage: ${film.letterboxdAverage}` : null,
	];
}

// The site's pink (#ff4fd8) as a share of white: black stays black, white turns pink
const PINK = [1, 0x4f / 0xff, 0xd8 / 0xff];

/** A poster is graded pink and black here, like the talk cards (scripts/fetch-talk-event-covers.mjs),
 * so a wall of hundreds doesn't each cost a phone a live WebGL canvas (isPretreatedThumbnail) */
export function gradePink(image) {
	return image
		.greyscale()
		.normalise()
		.toColourspace('srgb')
		.recomb([
			[PINK[0], 0, 0],
			[PINK[1], 0, 0],
			[PINK[2], 0, 0],
		]);
}

async function saveImage(url, path, width, { pink = false } = {}) {
	const buffer = Buffer.from(await (await get(url)).arrayBuffer());
	const image = sharp(buffer).resize({ width, withoutEnlargement: true });
	// A pink-and-black poster hides quality 60's artifacts and comes out about 11% smaller,
	// which keeps the poster wall inside its Lighthouse image budget (2026-11-28)
	await (pink ? gradePink(image) : image).webp({ quality: pink ? 60 : 72 }).toFile(path);
}

/** Letters and digits only, so Prettier's reformatting doesn't hide an identical text */
const textKey = (markdown) => markdown.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** True when a review of this film already on the site has the same text */
export function copyOfImportedReview(film, body, dir = CONTENT) {
	const key = textKey(body);
	return readdirSync(dir)
		.filter((f) => f.endsWith('.md'))
		.map((f) => readFileSync(`${dir}/${f}`, 'utf8'))
		.some((md) => {
			const url = md.match(/^letterboxdUrl:\s*'([^']+)'/m)?.[1];
			return (
				url !== undefined &&
				parseReviewUrl(url).film === film &&
				textKey(md.replace(/^---\n[\s\S]*?\n---\n/, '')) === key
			);
		});
}

/** One review ({ url, title, year, watched, rating, rewatch, spoilers, html }); exported so a
 * review missing from a stale RSS feed can be imported straight from its live page */
export async function importReview(r) {
	const slug = slugFromReviewUrl(r.url);
	const file = `${CONTENT}/${slug}.md`;
	if (existsSync(file)) return false;
	const body = reviewToMarkdown(r.html);
	if (!body) return false;
	// Letterboxd keeps a second diary entry with the same text (a re-log, Theater Camp's /1/)
	// as its own link; the site keeps one page for it, the one already imported
	if (copyOfImportedReview(parseReviewUrl(r.url).film, body)) return false;
	// Never strip a number off the slug to find the film: "oddity-2024" is a film, not a rewatch
	const film = await filmDetails(parseReviewUrl(r.url).film);
	mkdirSync(`${IMAGES}/${slug}`, { recursive: true });
	const front = [
		`title: ${yamlString(r.title)}`,
		`year: ${r.year}`,
		`date: ${r.watched}`,
		r.rating ? `rating: ${r.rating}` : null,
		r.rewatch ? 'rewatch: true' : null,
		r.spoilers ? 'spoilers: true' : null,
		film.director ? `director: ${yamlString(film.director)}` : null,
		film.genres.length ? `genres: [${film.genres.map(yamlString).join(', ')}]` : null,
		...filmStatsFront(film),
		`slug: ${yamlString(slug)}`,
		`description: ${yamlString(truncateAtWord(body.split('\n\n')[0].replace(/[*]/g, '').replace(/\s+/g, ' '), 159))}`,
		`letterboxdUrl: ${yamlString(r.url)}`,
	];
	if (film.poster) {
		await saveImage(film.poster, `${IMAGES}/${slug}/poster.webp`, 400, { pink: true });
		front.push(`poster: '/images/reviews/${slug}/poster.webp'`);
	}
	const backdrop = await findBackdrop(film);
	if (backdrop) {
		await saveImage(backdrop.url, `${IMAGES}/${slug}/backdrop.webp`, 1200);
		front.push(`heroImage: '/images/reviews/${slug}/backdrop.webp'`);
		front.push(`heroAlt: ${yamlString(`A still from ${r.title} (${r.year})`)}`);
	} else {
		console.warn(
			`NO BACKDROP for ${r.title} (${r.year}) on Letterboxd, TMDB or Plex: its share card falls back to the review's first frame, so add frames before it ships`,
		);
	}
	const markdown = `---\n${front.filter(Boolean).join('\n')}\n---\n\n${body}\n`;
	// Formatted like the rest of the repo, or the pre-push format check fails on it
	writeFileSync(file, await format(markdown, { ...(await resolveConfig(file)), filepath: file }));
	return true;
}

export function fromRss(xml) {
	return (
		[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
			// Only reviews: a diary log with no text comes through as "Watched on Friday..." (a
			// letterboxd-watch item), and lists have no film at all
			.filter(([, item]) => /<guid[^>]*>letterboxd-review-/.test(item))
			.map(([, item]) => {
				const tag = (t) =>
					decode(item.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`))?.[1]?.trim() ?? '');
				const description =
					item.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/)?.[1] ?? '';
				return {
					url: tag('link'),
					title: tag('letterboxd:filmTitle'),
					year: tag('letterboxd:filmYear'),
					watched: tag('letterboxd:watchedDate'),
					rating: Number(tag('letterboxd:memberRating')) || undefined,
					rewatch: tag('letterboxd:rewatch') === 'Yes',
					spoilers: tag('title').includes('(contains spoilers)'),
					html: description,
				};
			})
			.filter((r) => r.title && r.url.includes('/film/'))
	);
}

/** Minimal RFC 4180 parser: quoted fields with commas, doubled quotes and newlines */
export function parseCsv(text) {
	const rows = [];
	let row = [''];
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (quoted) {
			if (c === '"' && text[i + 1] === '"') row[row.length - 1] += text[i++];
			else if (c === '"') quoted = false;
			else row[row.length - 1] += c;
		} else if (c === '"') quoted = true;
		else if (c === ',') row.push('');
		else if (c === '\n') {
			rows.push(row);
			row = [''];
		} else if (c !== '\r') row[row.length - 1] += c;
	}
	if (row.length > 1 || row[0]) rows.push(row);
	const [head, ...data] = rows;
	return data.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

// boxd.it short links redirect to the review's own URL
async function resolveShortLink(shortUrl) {
	const res = await fetch(shortUrl, { headers: HEADERS, redirect: 'manual' });
	const url = res.headers.get('location');
	if (!url) throw new Error(`${shortUrl} did not redirect (${res.status})`);
	return url;
}

function fromExport(path) {
	const reviews = [];
	for (const row of parseCsv(readFileSync(path, 'utf8'))) {
		if (!row.Review.trim()) continue;
		reviews.push({
			shortUrl: row['Letterboxd URI'],
			title: row.Name,
			year: row.Year,
			watched: row['Watched Date'] || row.Date,
			rating: Number(row.Rating) || undefined,
			rewatch: row.Rewatch === 'Yes',
			spoilers: false,
			html: row.Review,
		});
	}
	return reviews;
}

/**
 * Gives every imported review still missing a backdrop one, once Letterboxd, TMDB or Plex has
 * it: a film reviewed the week it aired picks its art up on a later run. Returns how many.
 */
export async function addMissingBackdrops(dir = CONTENT) {
	let added = 0;
	for (const name of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
		const file = `${dir}/${name}`;
		const markdown = readFileSync(file, 'utf8');
		if (/^heroImage:/m.test(markdown)) continue;
		const url = markdown.match(/^letterboxdUrl:\s*'([^']+)'/m)?.[1];
		if (!url) continue;
		const slug = name.replace(/\.md$/, '');
		let backdrop;
		try {
			backdrop = await findBackdrop(await filmDetails(parseReviewUrl(url).film));
		} catch (err) {
			console.error(`FAILED backdrop for ${slug}: ${err.message}`);
			process.exitCode = 1;
			continue;
		} finally {
			// Letterboxd resets the connection when hit back to back
			await new Promise((done) => setTimeout(done, 500));
		}
		if (!backdrop) {
			console.warn(`NO BACKDROP for ${slug} on Letterboxd, TMDB or Plex: shares its first frame`);
			continue;
		}
		await saveImage(backdrop.url, `${IMAGES}/${slug}/backdrop.webp`, 1200);
		const title = markdown
			.match(/^title:\s*(.+)$/m)?.[1]
			.replace(/^['"]|['"]$/g, '')
			.replace(/''/g, "'");
		const year = markdown.match(/^year:\s*(\d+)/m)?.[1];
		const hero = [
			`heroImage: '/images/reviews/${slug}/backdrop.webp'`,
			`heroAlt: ${yamlString(`A still from ${title} (${year})`)}`,
		].join('\n');
		const updated = markdown.replace(/^(letterboxdUrl:.*)$/m, `$1\n${hero}`);
		writeFileSync(file, await format(updated, { ...(await resolveConfig(file)), filepath: file }));
		console.log(`backdrop for ${slug} from ${backdrop.source}`);
		added++;
	}
	return added;
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const exportAt = process.argv.indexOf('--export');
	const rss = exportAt > 0 ? '' : await (await get(`https://letterboxd.com/${USER}/rss/`)).text();
	const reviews = exportAt > 0 ? fromExport(process.argv[exportAt + 1]) : fromRss(rss);
	mkdirSync(CONTENT, { recursive: true });
	let added = 0;
	for (const r of reviews) {
		try {
			r.url ??= await resolveShortLink(r.shortUrl);
			if (await importReview(r)) {
				console.log(`added ${slugFromReviewUrl(r.url)}`);
				added++;
			}
			// Letterboxd resets the connection when hit back to back
			await new Promise((done) => setTimeout(done, 500));
		} catch (err) {
			console.error(`FAILED ${r.title} (${r.year}): ${err.message}`);
			process.exitCode = 1;
		}
	}
	console.log(`${added} new reviews, ${reviews.length} checked`);
	console.log(`${await addMissingBackdrops()} older reviews got a backdrop`);
	// The stats page counts every logged film, not only reviews (scripts/letterboxd-diary.mjs)
	if (rss) console.log(`${await syncDiaryFromRss(rss)} new diary entries`);
	// New reviews, and older ones whose film joined Bechdel Script Test since, get its link
	console.log(`${await linkBechdel()} reviews linked to Bechdel Script Test`);
}
