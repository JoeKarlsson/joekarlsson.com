#!/usr/bin/env python3
"""List YouTube videos whose title or description names Joe or links his work that aren't archived or on /talks yet.

  python3 -I .claude/skills/coverage-scan/scripts/youtube-appearances.py [--out found.json]

Run from the site repo root, on the home LAN (it reads the NAS's video inventory over SSH).
Organizer uploads often leave Joe's name out of the title and put it only in the description
(the AWS CloudQuery series, 2025), so a title search misses them; YouTube search does read
descriptions. Candidates come from name searches plus every upload on his employers' channels;
each one not already known is fetched in full and kept when its title or description names him.

Known (skipped): src/data/talk-videos.json, talks.ts, shorts.ts, coverage.ts, the NAS's _metadata/downloaded.txt
and video-index.jsonl, and every YouTube link in the skill's rejected.md. Prints each hit as
`id | channel | upload date | title` with the sentence that names him, and writes them all to --out.
The name match is loose on purpose (other Joe Karlssons exist): every hit still needs a look.

Reading each description is the slow part (2,345 videos took about 6 hours in Dec 2026, YouTube
throttling every batch), and nearly all of them never mention him. Each video read and found
not to name or cite him goes in CLEARED as the scan runs, so the next scan, or a rerun after
a stopped one, reads only videos it hasn't seen.

A video can also cite his work without naming him: a description linking a project site or an
employer post he wrote (each crosspost's canonicalUrl). Those hits are marked `cites`; they're
coverage leads for coverage.ts, not appearances for talks.ts.
"""
import argparse, json, re, subprocess, time
from pathlib import Path

NAS = ['ssh', '-o', 'BatchMode=yes', '-p', '24', 'joeKarlsson@192.168.0.182']
NAS_META = '/volume1/data/media/My Videos/_metadata'
SKILL = Path(__file__).resolve().parent.parent
CLEARED = Path.home() / '.local/state/coverage-scan/youtube-cleared.txt'
JOE = re.compile(r'joe\s*karl?s+on|joekarlsson', re.I)
YOUTUBE_ID = re.compile(r'(?:youtu\.be/|[?&]v=)([\w-]{11})')
# His project sites; joekarlsson.com/.io/.dev, github.com/JoeKarlsson and the Substack already match JOE.
# Not cropart.com: it's the crop-art community's site, and cropart.com.br a Brazilian publisher
PROJECTS = ['bechdel.io']

EMPLOYERS = ['CloudQuery', 'env0', 'Tinybird', 'SingleStore', 'MongoDB', 'CData', 'Best Buy', 'DevLeague']
FORMATS = ['webinar', 'podcast', 'livestream', 'interview', 'demo', 'talk', 'panel', 'workshop', 'conference']
TOPICS = ['AWS', 'Google Cloud', 'Azure', 'Kafka', 'Postgres', 'ClickHouse', 'IoT', 'MCP', 'cloud asset inventory',
	'developer advocate', 'DevRel', 'JavaScript', 'React', 'Node.js']
# Employer channels small enough to read every description; MongoDB's is too big (rate limits), so only searched
CHANNELS = ['@cloudquery', '@envzero', '@tinybird', '@SingleStore', '@CDataSoftware']


def post_urls():
	"""The employer posts he wrote, from each crosspost's canonicalUrl, without scheme or www."""
	urls = set()
	for f in Path('src/content/blog').glob('*.md'):
		m = re.search(r"^canonicalUrl:\s*['\"]?https?://(?:www\.)?([^'\"\s]+)", f.read_text(), re.M)
		if m:
			urls.add(m.group(1).rstrip('/'))
	return urls


def nas_text(name):
	out = subprocess.run(NAS + [f'cat "{NAS_META}/{name}"'], capture_output=True, text=True, check=True)
	return out.stdout


def known_ids():
	ids = {v['id'] for v in json.loads(Path('src/data/talk-videos.json').read_text())}
	for f in ('src/data/talks.ts', 'src/data/shorts.ts'):
		ids |= set(re.findall(r"['\"]([\w-]{11})['\"]", Path(f).read_text()))
	ids |= {l.split()[1] for l in nas_text('downloaded.txt').splitlines() if l.startswith('youtube ')}
	ids |= {json.loads(l).get('id') for l in nas_text('video-index.jsonl').splitlines() if l.strip()}
	# Videos already on /featured as coverage, and leads already turned down
	for f in (Path('src/data/coverage.ts'), SKILL / 'rejected.md'):
		ids |= set(YOUTUBE_ID.findall(f.read_text()))
	return ids


def flat(url):
	out = subprocess.run(['yt-dlp', '--flat-playlist', '--sleep-requests', '1', '-j', url], capture_output=True, text=True)
	# A channel that never streamed has no streams tab; that's an empty list, not a failure
	if out.returncode and 'does not have a' in out.stderr:
		return []
	if out.returncode and not out.stdout:
		raise SystemExit(f'yt-dlp failed on {url}: {out.stderr.strip()[-300:]}')
	return [json.loads(l) for l in out.stdout.splitlines() if l.strip()]


def full_metadata(ids):
	"""Full info for each id, 25 per yt-dlp call; waits out a rate limit and retries the batch once."""
	for attempt in (1, 2):
		out = subprocess.run(['yt-dlp', '-j', '--skip-download', '--ignore-errors', '--no-warnings', '--sleep-requests', '1.5']
			+ [f'https://youtu.be/{v}' for v in ids], capture_output=True, text=True)
		infos = {}
		for line in out.stdout.splitlines():
			try:
				info = json.loads(line)
			except ValueError:
				continue
			infos[info['id']] = info
		if '429' not in out.stderr or attempt == 2:
			return infos
		print('  rate limited; waiting 120s', flush=True)
		time.sleep(120)


def main():
	parser = argparse.ArgumentParser()
	parser.add_argument('--out', default='youtube-appearances.json')
	args = parser.parse_args()

	known = known_ids()
	CLEARED.parent.mkdir(parents=True, exist_ok=True)
	cleared = set(CLEARED.read_text().split()) if CLEARED.exists() else set()
	print(f'{len(known)} known videos, {len(cleared)} read before and cleared', flush=True)
	known |= cleared
	queries = ['"Joe Karlsson"', 'Joe Karlson'] + [f'Joe Karlsson {w}' for w in EMPLOYERS + FORMATS + TOPICS]
	# YouTube search reads descriptions, so a description that only links his sites turns up too
	queries += ['"joekarlsson.com"', '"joekarlsson.io"', '"github.com/JoeKarlsson"', 'JoeKarlsson1']
	queries += [f'"{p}"' for p in PROJECTS]
	cites = re.compile('|'.join(re.escape(u) for u in sorted(post_urls()) + PROJECTS), re.I)
	sources = [f'ytsearch100:{q}' for q in queries]
	sources += [f'https://www.youtube.com/{c}/{tab}' for c in CHANNELS for tab in ('videos', 'streams')]
	candidates = {}
	for source in sources:
		hits = [h for h in flat(source) if h.get('id') and h['id'] not in known]
		print(f'{source}: {len(hits)} unknown', flush=True)
		for h in hits:
			candidates.setdefault(h['id'], h.get('title'))

	print(f'{len(candidates)} unknown videos; reading their descriptions', flush=True)
	found, unreadable, ids = [], [], list(candidates)
	for i in range(0, len(ids), 25):
		batch = ids[i:i + 25]
		print(f'  batch {i // 25 + 1} of {-(-len(ids) // 25)}', flush=True)
		infos = full_metadata(batch)
		clear = []
		for v in batch:
			info = infos.get(v)
			if not info:
				unreadable.append(v)
				continue
			text = f"{info.get('title', '')}\n{info.get('description') or ''}"
			m, kind = JOE.search(text), 'names'
			if not m:
				m, kind = cites.search(text), 'cites'
			if not m:
				clear.append(v)
				continue
			hit = {'id': v, 'kind': kind, 'channel': info.get('channel'), 'date': info.get('upload_date'),
				'title': info.get('title'), 'duration': info.get('duration_string'),
				'match': text[max(0, m.start() - 100):m.end() + 100].replace('\n', ' ')}
			found.append(hit)
			print(f"  {v} | {kind} | {hit['channel']} | {hit['date']} | {hit['title']}\n      {hit['match']}", flush=True)
		Path(args.out).write_text(json.dumps(found, indent=1))
		with CLEARED.open('a') as f:
			f.writelines(f'{v}\n' for v in clear)
	print(f'done: {len(found)} name or cite Joe; {len(unreadable)} unreadable (private, removed or blocked): {" ".join(unreadable)}')


if __name__ == '__main__':
	main()
