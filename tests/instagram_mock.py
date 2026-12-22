#!/usr/bin/env python3
"""Checks tools/instagram.py against a pretend Instagram API (no token or network needed).

    python3 tests/instagram_mock.py          # runs the checks, then removes public/ig/
    python3 tests/instagram_mock.py --keep   # keeps public/ig/ so a local build shows the strip

The pretend posts use photos from public/gallery/mid/. It checks: no token means no strip and
exit 0; a video uses its thumbnail; posts with a bad link or a broken image are skipped; at
most 8 posts; images are 480x600; a dead token still exits 0 without a strip. Both kinds of
token: Instagram login (IG..., graph.instagram.com) and Unified login (EAA..., graph.facebook.com).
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
GOOD = 'IGgood-token'      # Instagram login tokens start with IG
FB_GOOD = 'EAAgood-token'  # Unified login tokens start with EAA
ACCT = '17840000000000001'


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
        fb = u.path.startswith('/fb/')
        if q.get('access_token') != (FB_GOOD if fb else GOOD):
            return self.send(400, b'{"error":{"message":"Invalid OAuth access token"}}')
        if q.get('fields') == 'followers_count' and u.path in ('/me', f'/fb/{ACCT}'):
            return self.send(200, json.dumps({'followers_count': 4893, 'id': ACCT}).encode())
        if u.path == '/fb/me/assigned_instagram_accounts':
            return self.send(200, json.dumps({'data': [{'id': '17840000000000009', 'username': 'someone.else'},
                                                       {'id': ACCT, 'username': 'lim.karhong'}]}).encode())
        if u.path == f'/fb/{ACCT}/media':   # Unified login: ids only, read each post
            return self.send(200, json.dumps({'data': [{'id': m['id']} for m in self.posts(base)]}).encode())
        if fb and u.path[4:].isdigit():
            m = next((m for m in self.posts(base) if m['id'] == u.path[4:]), None)
            return self.send(200 if m else 404, json.dumps(m or {}).encode())
        if u.path == '/refresh_access_token':
            return self.send(200, json.dumps({'access_token': GOOD, 'expires_in': 5184000}).encode())
        if u.path == '/me/media':
            return self.send(200, json.dumps({'data': self.posts(base)}).encode())
        self.send(404, b'{}')

    def posts(self, base):
            data = []
            for n in range(12):
                m = {'id': str(1790000000 + n), 'media_type': 'IMAGE', 'timestamp': f'2026-12-{19 - n:02d}T09:00:00+0000',
                     'permalink': f'https://www.instagram.com/p/MOCK{n}/', 'media_url': f'{base}/img/{n}.jpg',
                     'caption': f'Photo number {n} in Japan 🇯🇵\n\n#japan #fujifilm @someone'}
                if n == 1:
                    m.update(media_type='VIDEO', media_url=f'{base}/video.mp4', thumbnail_url=f'{base}/img/1.jpg',
                             permalink='https://www.instagram.com/reel/MOCK1/')
                if n == 4:   # a trial reel: not on the profile grid
                    m.update(media_type='VIDEO', media_product_type='REELS', is_shared_to_feed=False,
                             thumbnail_url=f'{base}/img/4.jpg', permalink='https://www.instagram.com/reel/MOCK4/')
                if n == 1:
                    m.update(media_product_type='REELS', is_shared_to_feed=True)
                if n == 2:
                    m['permalink'] = 'https://example.com/not-instagram'
                data.append(m)
            return data


def run(token):
    env = {**os.environ, 'IG_API': f'http://127.0.0.1:{srv.server_port}', 'FB_API': f'http://127.0.0.1:{srv.server_port}/fb', 'IG_TOKEN': token,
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
code2, out2 = run('EAAdead-token')
code, out = max(code, code2), out + out2
ok('dead tokens: exit 0 and write nothing', code == 0 and not OUT.exists(), out)
ok('dead tokens: not printed', 'dead-token' not in out, out)

for kind, tok in (('Instagram login', GOOD), ('Unified login', FB_GOOD)):
    shutil.rmtree(OUT, ignore_errors=True)
    code, out = run(tok)
    ok(f'{kind}: good token: exits 0', code == 0, out)
    j = json.loads((OUT / 'latest.json').read_text()) if (OUT / 'latest.json').exists() else {'posts': []}
    posts = j['posts']
    ids = [p['id'] for p in posts]
    ok(f'{kind}: follower count', j.get('followers') == 4893, j.get('followers'))
    ok(f'{kind}: 8 posts', len(posts) == 8, ids)
    ok(f'{kind}: bad link and broken image skipped', '1790000002' not in ids and '1790000003' not in ids, ids)
    ok(f'{kind}: trial reel left out', '1790000004' not in ids, ids)
    ok(f'{kind}: video uses its thumbnail and is marked', any(p['id'] == '1790000001' and p['video'] for p in posts), posts[:2])
    ok(f'{kind}: alt text has no hashtags or mentions', all('#' not in p['alt'] and '@' not in p['alt'] for p in posts), [p['alt'] for p in posts][:2])
    from PIL import Image  # noqa: E402
    sizes = {Image.open(OUT / f'{i}.{ext}').size for i in ids for ext in ('jpg', 'avif')}
    ok(f'{kind}: every post names its AVIF', all(p.get('avif') == f"ig/{p['id']}.avif" for p in posts), posts[:2])
    ok(f'{kind}: images are 480x600', sizes == {(480, 600)}, sizes)
    ok(f'{kind}: only the strip files in public/ig', sorted(f.name for f in OUT.iterdir()) == sorted([f'{i}.{e}' for i in ids for e in ('avif', 'jpg')] + ['latest.json']))
print('total', sum(f.stat().st_size for f in OUT.iterdir()) // 1024, 'KB')

srv.shutdown()
if '--keep' not in sys.argv:
    shutil.rmtree(OUT, ignore_errors=True)
print(f'{fails} failed' if fails else 'all passed')
sys.exit(1 if fails else 0)
