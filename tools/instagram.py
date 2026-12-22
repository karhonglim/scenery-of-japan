#!/usr/bin/env python3
"""Fetches the latest Instagram posts for the "Latest on Instagram" strip on the home page.

    IG_TOKEN=... python3 tools/instagram.py

Writes public/ig/latest.json and one small picture per post, as AVIF and as JPEG for browsers
without AVIF (public/ig/<id>.avif and .jpg). The site build
reads latest.json; without it the strip is simply left out. public/ig/ is not committed: the
GitHub Actions build runs this every night and on every push, before `npm run build`.

IG_TOKEN is an access token for a professional Instagram account, of either kind Meta's App
Dashboard makes: "API setup with Instagram login" gives one starting with IG (graph.instagram.com),
"API setup with Unified login" one starting with EAA (graph.facebook.com). It lives in the
repository's GitHub Secrets only, never in a file.
See README.md, "Latest on Instagram", for how to make one.

Without IG_TOKEN, or if Instagram can't be reached, this prints a note and exits 0, so the
site still builds (without the strip). Needs Pillow.
"""
import io
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'ig'
API = os.environ.get('IG_API', 'https://graph.instagram.com').rstrip('/')    # IG_API, FB_API: tests only
FB_API = os.environ.get('FB_API', 'https://graph.facebook.com/v27.0').rstrip('/')
COUNT = 8                 # posts shown
W, H = 480, 600           # 4:5, the shape of an Instagram post in the feed
BASE_FIELDS = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
# media_product_type and is_shared_to_feed tell a trial reel (shown only to non-followers,
# never on the profile grid) from a normal one; trial reels are left out of the strip.
FIELDS = BASE_FIELDS + ',media_product_type,is_shared_to_feed'


def note(msg, warn=False):
    # On GitHub Actions a ::warning:: line shows on the run's summary page.
    print(('::warning::' if warn and os.environ.get('GITHUB_ACTIONS') else '') + 'instagram: ' + msg)


def get(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': 'site-build'})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def api(path, base=None, **params):
    return json.loads(get(f'{base or API}/{path}?{urllib.parse.urlencode(params)}'))


def media_api(path, base=None, **params):
    # If Instagram ever refuses the trial-reel fields, read the posts without them.
    try:
        return api(path, base, fields=FIELDS, **params)
    except urllib.error.HTTPError as e:
        if e.code != 400:
            raise
        note('trial-reel fields refused, so trial reels cannot be told apart', warn=True)
        return api(path, base, fields=BASE_FIELDS, **params)


def followers(path, base, token):
    """The number of followers, for "Join 4,700+ people following" (app/components/About.tsx). None if Instagram won't say."""
    try:
        n = api(path, base, fields='followers_count', access_token=token).get('followers_count')
    except Exception as e:  # noqa: BLE001 (never print the URL: it holds the token)
        note(f'no follower count ({type(e).__name__}); the page keeps the number typed in About.tsx', warn=True)
        return None
    return n if isinstance(n, int) and n > 0 else None


def is_trial_reel(m):
    return m.get('media_product_type') == 'REELS' and m.get('is_shared_to_feed') is False


def media_instagram_login(token):
    # A long-lived token lasts 60 days; refreshing it (allowed once it's a day old) restarts
    # the 60 days. Nightly builds keep it alive. A failed refresh is not a problem by itself.
    try:
        api('refresh_access_token', grant_type='ig_refresh_token', access_token=token)
    except Exception as e:  # noqa: BLE001
        note(f'token refresh skipped ({type(e).__name__})')
    return media_api('me/media', limit=COUNT * 2, access_token=token).get('data', []), followers('me', None, token)


def media_unified_login(token):
    # Unified login: the token belongs to the app's business, so first find the Instagram
    # account it was given, then read that account's posts.
    accts = api('me/assigned_instagram_accounts', base=FB_API, fields='id,username', access_token=token).get('data', [])
    want = os.environ.get('IG_USERNAME', 'lim.karhong')
    acct = next((a for a in accts if a.get('username') == want), accts[0] if accts else None)
    if not acct or not re.fullmatch(r'\d{1,30}', str(acct.get('id', ''))):
        raise LookupError('no Instagram account is shared with this token')
    data = media_api(f"{acct['id']}/media", base=FB_API, limit=COUNT * 2, access_token=token).get('data', [])
    # if the list came back with ids only, read each post
    return [m if m.get('permalink') else media_api(m['id'], base=FB_API, access_token=token)
            for m in data if re.fullmatch(r'\d{1,30}', str(m.get('id', '')))], followers(acct['id'], FB_API, token)


def alt_text(caption):
    """First line of the caption, without hashtags or mentions, at most about 120 characters."""
    line = next((l for l in (caption or '').splitlines() if l.strip()), '')
    line = re.sub(r'[#@][\w.]+', '', line)
    line = re.sub(r'\s+', ' ', line).strip(' -–—|·,.')
    if len(line) > 120:
        line = line[:117].rsplit(' ', 1)[0] + '…'
    return line


def main():
    token = os.environ.get('IG_TOKEN', '').strip()
    if not token:
        note('no IG_TOKEN, so the strip is left out')
        return
    try:
        data, count = (media_instagram_login if token.startswith('IG') else media_unified_login)(token)
    except Exception as e:  # noqa: BLE001 (never print the URL: it holds the token)
        note(f'could not read the posts ({type(e).__name__}); is IG_TOKEN still valid? The strip is left out.', warn=True)
        return

    posts = []
    for m in data:
        if len(posts) >= COUNT:
            break
        pid = str(m.get('id', ''))
        if is_trial_reel(m):
            note(f'skipped trial reel {pid}')
            continue
        link = m.get('permalink', '')
        src = m.get('thumbnail_url') if m.get('media_type') == 'VIDEO' else m.get('media_url')
        if not re.fullmatch(r'\d{1,30}', pid) or not src or not link.startswith('https://www.instagram.com/'):
            continue
        try:
            im = Image.open(io.BytesIO(get(src)))
            im = ImageOps.exif_transpose(im).convert('RGB')
            im = ImageOps.fit(im, (W, H), Image.LANCZOS)
        except Exception as e:  # noqa: BLE001
            note(f'skipped post {pid} ({type(e).__name__})')
            continue
        posts.append((pid, im, {
            'id': pid,
            'url': link,
            'img': f'ig/{pid}.jpg',
            'alt': alt_text(m.get('caption')),
            'time': m.get('timestamp', ''),
            'video': m.get('media_type') == 'VIDEO',
        }))

    if not posts:
        note('no posts with a picture came back, so the strip is left out', warn=True)
        return
    OUT.mkdir(parents=True, exist_ok=True)
    for old in [*OUT.glob('*.jpg'), *OUT.glob('*.avif')] + [OUT / 'latest.json']:
        old.unlink(missing_ok=True)
    for pid, im, post in posts:
        im.save(OUT / f'{pid}.jpg', 'JPEG', quality=80, optimize=True, progressive=True)
        try:                  # about half the size; quality 55 as in tools/avif.py
            im.save(OUT / f'{pid}.avif', 'AVIF', quality=55)
            post['avif'] = f'ig/{pid}.avif'
        except Exception as e:  # noqa: BLE001 (a Pillow without AVIF: the JPEG is enough)
            (OUT / f'{pid}.avif').unlink(missing_ok=True)
            note(f'no AVIF for post {pid} ({type(e).__name__})')
    (OUT / 'latest.json').write_text(json.dumps({
        'updated': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        **({'followers': count} if count else {}),
        'posts': [p for _, _, p in posts],
    }, ensure_ascii=False, indent=1))
    note(f'{len(posts)} posts written to public/ig/' + (f', {count} followers' if count else ''))


if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # noqa: BLE001 (the site must still build)
        note(f'failed ({type(e).__name__}); the strip is left out', warn=True)
    sys.exit(0)
