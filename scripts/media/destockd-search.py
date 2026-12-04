"""Find header-clip candidates in FedFlix's public-domain footage, shot by shot, through destockd.com.

  python3 scripts/media/destockd-search.py <out-dir> <query words...>
      the top 24 shots for a query: <out-dir>/sheet.png (6 across, in hit order, tile 0 top left)
      and <out-dir>/hits.json; prints index, film, shot, length and match score
  python3 scripts/media/destockd-search.py --around <clip-url> <out-dir>
      the shots either side of one shot in the same film (a scene often runs over several
      short shots), same outputs
  python3 scripts/media/destockd-search.py --frames <out.png> <hits.json>:<index>...
      a closer look: each chosen hit's first, middle and last frame in a row (does it move?)

Scores under ~0.28 are weak matches. Then make the loop with scripts/media/archival-clip.sh
<clip-url's downloaded mp4> <out-basename>; it needs a clean run of 2.9s or more.
"""
import json, os, re, subprocess, sys, urllib.parse, urllib.request

UA = {'User-Agent': 'Mozilla/5.0'}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def duration(url):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', url],
                       capture_output=True, text=True)
    return float(r.stdout) if r.returncode == 0 and r.stdout.strip() else None


def sheet(out, hits):
    tiles = []
    for i, h in enumerate(hits):
        jpg = f'{out}/{i:02d}.jpg'
        # A crashed earlier run leaves its tiles here; never let one stand in for this hit
        if os.path.exists(jpg):
            os.remove(jpg)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{min(0.4, h['seconds'] / 2):.2f}", '-i', h['clip'],
                        '-frames:v', '1', '-vf', 'scale=240:135,setsar=1,format=yuvj420p', jpg])
        # ffmpeg can exit 0 without writing a frame; a black tile keeps tile i on hit i
        if not os.path.exists(jpg):
            print(f'tile {i}: no keyframe', file=sys.stderr)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=black:240x135',
                            '-frames:v', '1', jpg], check=True)
        tiles.append(jpg)
    layout = '|'.join(f'{(i % 6) * 240}_{(i // 6) * 135}' for i in range(len(tiles)))
    stack = ''.join(f'[{i}:v]' for i in range(len(tiles))) + f'xstack=inputs={len(tiles)}:layout={layout}:fill=black[o]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *[a for t in tiles for a in ('-i', t)], '-filter_complex', stack,
                    '-map', '[o]', '-frames:v', '1', f'{out}/sheet.png'], check=True)
    for t in tiles:
        os.remove(t)


def frames(out, picks):
    tiles = []
    for p in picks:
        path, i = p.rsplit(':', 1)
        h = json.load(open(path))[int(i)]
        for t in (0.2, h['seconds'] / 2, h['seconds'] - 0.3):
            jpg = f'{out}.{len(tiles):02d}.jpg'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', h['clip'], '-frames:v', '1',
                            '-vf', 'scale=480:270,setsar=1,format=yuvj420p', jpg], check=True)
            tiles.append(jpg)
        print(p, h['film'], h['shot'], f"{h['seconds']:.1f}s", h['clip'])
    layout = '|'.join(f'{(i % 3) * 480}_{(i // 3) * 270}' for i in range(len(tiles)))
    stack = ''.join(f'[{i}:v]' for i in range(len(tiles))) + f'xstack=inputs={len(tiles)}:layout={layout}[o]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *[a for t in tiles for a in ('-i', t)], '-filter_complex', stack,
                    '-map', '[o]', '-frames:v', '1', out], check=True)
    for t in tiles:
        os.remove(t)


def main(args):
    if args[0] == '--frames':
        return frames(args[1], args[2:])
    if args[0] == '--around':
        url, out = args[1], args[2]
        shot = re.search(r'/shot_(\d+)\.mp4$', url)
        if not shot:
            sys.exit(f'not a destockd shot URL (…/shot_NNN.mp4): {url}')
        base, n = url[:shot.start()], int(shot[1])
        hits = [{'film': urllib.parse.unquote(base.rsplit('/', 1)[1]), 'shot': f'shot_{s:03d}',
                 'clip': f'{base}/shot_{s:03d}.mp4', 'score': None} for s in range(max(1, n - 8), n + 9)]
    else:
        out, query = args[0], ' '.join(args[1:])
        hits = json.loads(get('https://destockd.com/api/search?' + urllib.parse.urlencode({'q': query, 'page': 1})))['results'][:24]
    os.makedirs(out, exist_ok=True)
    for h in hits:
        h['seconds'] = duration(h['clip'])
    hits = [h for h in hits if h['seconds']]
    for i, h in enumerate(hits):
        print(i, h['film'][:55], h['shot'], f"{h['seconds']:.1f}s", h['score'] or '')
    json.dump(hits, open(f'{out}/hits.json', 'w'), indent=1)
    sheet(out, hits)


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1:])
