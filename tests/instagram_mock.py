#!/usr/bin/env python3
"""Checks tools/instagram.py against a pretend Instagram API (no token or network needed).

    python3 tests/instagram_mock.py          # runs the checks, then removes public/ig/
    python3 tests/instagram_mock.py --keep   # keeps public/ig/ so a local build shows the strip

The pretend posts use photos from public/gallery/mid/. It checks: no token means no strip and
exit 0; a video uses its thumbnail; posts with a bad link or a broken image are skipped; at
most 8 posts; images are 480x600; a dead token still exits 0 without a strip.
"""
import json
import os
import shutil
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'ig'
PICS = sorted((ROOT / 'public' / 'gallery' / 'mid').glob('*.jpg'))[:12]
GOOD = 'good-token'


class Mock(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, body, kind='application/json'):
        self.send_response(code)
        self.send_header('Content-Type', kind)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        base = f'http://127.0.0.1:{self.server.server_port}'
        if u.path.startswith('/img/'):
            n = int(u.path[5:-4])
            if n == 3:
                return self.send(404, b'gone', 'text/plain')
            return self.send(200, PICS[n].read_bytes(), 'image/jpeg')
        if q.get('access_token') != GOOD:
            return self.send(400, b'{"error":{"message":"Invalid OAuth access token"}}')
        if u.path == '/refresh_access_token':
            return self.send(200, json.dumps({'access_token': GOOD, 'expires_in': 5184000}).encode())
        if u.path == '/me/media':
            data = []
            for n in range(12):
                m = {'id': str(1790000000 + n), 'media_type': 'IMAGE', 'timestamp': f'2026-12-{19 - n:02d}T09:00:00+0000',
                     'permalink': f'https://www.instagram.com/p/MOCK{n}/', 'media_url': f'{base}/img/{n}.jpg',
                     'caption': f'Photo number {n} in Japan 🇯🇵\n\n#japan #fujifilm @someone'}
                if n == 1:
                    m.update(media_type='VIDEO', media_url=f'{base}/video.mp4', thumbnail_url=f'{base}/img/1.jpg',
                             permalink='https://www.instagram.com/reel/MOCK1/')
                if n == 2:
                    m['permalink'] = 'https://example.com/not-instagram'
                data.append(m)
            return self.send(200, json.dumps({'data': data}).encode())
        self.send(404, b'{}')


def run(token):
    env = {**os.environ, 'IG_API': f'http://127.0.0.1:{srv.server_port}', 'IG_TOKEN': token,
           'NO_PROXY': '127.0.0.1,localhost', 'no_proxy': '127.0.0.1,localhost'}
    if not token:
        env.pop('IG_TOKEN')
    r = subprocess.run([sys.executable, str(ROOT / 'tools' / 'instagram.py')], env=env, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


fails = 0


def ok(name, cond, info=''):
    global fails
    fails += not cond
    print(('PASS ' if cond else 'FAIL ') + name + (f'  [{info}]' if info and not cond else ''))


srv = ThreadingHTTPServer(('127.0.0.1', 0), Mock)
threading.Thread(target=srv.serve_forever, daemon=True).start()
shutil.rmtree(OUT, ignore_errors=True)

code, out = run('')
ok('no token: exits 0 and writes nothing', code == 0 and not OUT.exists(), out)

code, out = run('dead-token')
ok('dead token: exits 0 and writes nothing', code == 0 and not OUT.exists(), out)
ok('dead token: the token is not printed', 'dead-token' not in out, out)

code, out = run(GOOD)
ok('good token: exits 0', code == 0, out)
j = json.loads((OUT / 'latest.json').read_text()) if (OUT / 'latest.json').exists() else {'posts': []}
posts = j['posts']
ids = [p['id'] for p in posts]
ok('8 posts', len(posts) == 8, ids)
ok('bad link and broken image skipped', '1790000002' not in ids and '1790000003' not in ids, ids)
ok('video uses its thumbnail and is marked', any(p['id'] == '1790000001' and p['video'] for p in posts), posts[:2])
ok('alt text has no hashtags or mentions', all('#' not in p['alt'] and '@' not in p['alt'] for p in posts), [p['alt'] for p in posts][:2])
from PIL import Image  # noqa: E402
sizes = {Image.open(OUT / f'{i}.jpg').size for i in ids}
ok('images are 480x600', sizes == {(480, 600)}, sizes)
ok('only the strip files in public/ig', sorted(f.name for f in OUT.iterdir()) == sorted([f'{i}.jpg' for i in ids] + ['latest.json']))
print('total', sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB')

srv.shutdown()
if '--keep' not in sys.argv:
    shutil.rmtree(OUT, ignore_errors=True)
print(f'{fails} failed' if fails else 'all passed')
sys.exit(1 if fails else 0)
