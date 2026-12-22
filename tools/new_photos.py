#!/usr/bin/env python3
"""Captions for new photos: Claude drafts them in the project, the owner checks them, and only then do they go
on the site. No AI runs on the site or in the deploy, and no key is needed. The steps are in README.md, "Captions for new photos".

    python3 tools/new_photos.py                      # which photos are new?
    python3 tools/new_photos.py draft FOLDER [id …]  # make FOLDER/drafts.json (facts, empty captions and place notes) and numbered pictures
    python3 tools/new_photos.py check FOLDER         # after writing the captions: check them, and number them for the owner
    python3 tools/new_photos.py apply FOLDER 1 3 4   # put the numbers the owner approved on the site ("all" for every one)
    python3 tools/new_photos.py restore              # after a new atlas export: put the approved captions back

Keep FOLDER outside the repository: it is public, and drafts are not approved yet.
tools/captions.json holds the approved captions (captions) and the ids already dealt with (seen).
"""
import json, math, re, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
GALLERY, PLACES = ROOT / 'public/gallery/photos.json', ROOT / 'public/places.json'
CAPTIONS, VISIT = ROOT / 'tools/captions.json', ROOT / 'app/data/visit.json'   # visit.json: when to go and how to get there, keyed by place name
JST = timezone(timedelta(hours=9))
UNKNOWN = 'Unplaced photo'
MAX = 90          # characters: about two lines on a phone
NOTE = {'when': 160, 'how': 160, 'know': 140}   # the longest each part of a place note may be; know may be left out
read = lambda f: json.loads(f.read_text())


def write(f, data, **kw):
    text = json.dumps(data, ensure_ascii=False, **(kw or {'indent': 1}))
    if not kw:   # a position stays on one line, as in places.json
        text = re.sub(r'\[\s+(-?[\d.]+),\s+(-?[\d.]+)\s+\]', r'[\1, \2]', text) + '\n'
    f.write_text(text)


def km(a, b):
    dy, dx = (a[0] - b[0]) * 111, (a[1] - b[1]) * 111 * math.cos(math.radians(a[0]))
    return math.hypot(dx, dy)


class Site:
    def __init__(self):
        self.gallery, self.places, self.captions = read(GALLERY), read(PLACES), read(CAPTIONS)
        self.visit = read(VISIT) if VISIT.exists() else None
        self.photos = {p['id']: p for p in self.gallery['photos']}
        self.new = [i for i in self.photos if i not in set(self.captions['seen'])]

    def place(self, pid):
        """The place already known for a photo, or None. Names in _check are guesses, so they don't count."""
        name = self.places.get(pid) or self.photos[pid]['place']
        return None if name == UNKNOWN or pid in self.places['_check'] else name

    def needs_note(self, name):
        return bool(name) and name in self.places['_pins'] and name not in (self.visit or {})

    def facts(self, pid):
        p, out = self.photos[pid], {}
        if p.get('time') and not p.get('timeGuess'):
            out['taken'] = datetime.fromtimestamp(p['time'] / 1000, JST).strftime('%Y-%m-%d %H:%M') + ' Japan time'
        elif p.get('season'):
            out['season'] = p['season']
        if p.get('lat') is not None:
            out['gps'] = [p['lat'], p['lon']]
            near = sorted((km(out['gps'], at), name) for name, at in self.places['_pins'].items())[:3]
            out['named places nearby'] = [f'{name} ({d:.1f} km)' for d, name in near if d < 5]
        if p.get('time'):   # only a clue for the question to the owner, never proof of the place
            near = [(abs(q['time'] - p['time']), i) for i, q in self.photos.items() if i != pid and q.get('time') and self.place(i)]
            out['taken around the same time'] = [f'{self.place(i)} ({t / 60000:.0f} min apart)' for t, i in sorted(near)[:3] if t < 6 * 3600e3]
        return {k: v for k, v in out.items() if v}


def picture(site, ids, first, out):
    """Photos side by side with their numbers, so that they can be looked at and talked about."""
    cell, cols = 520, min(3, len(ids))
    rows = math.ceil(len(ids) / cols)
    sheet, font = Image.new('RGB', (cols * cell, rows * cell), '#f4f0e8'), ImageFont.load_default(34)
    draw = ImageDraw.Draw(sheet)
    for k, pid in enumerate(ids):
        im = Image.open(ROOT / f'public/gallery/mid/{pid}.jpg').convert('RGB')
        im.thumbnail((cell - 20, cell - 20))
        x, y = k % cols * cell + (cell - im.width) // 2, k // cols * cell + (cell - im.height) // 2
        sheet.paste(im, (x, y))
        draw.rectangle((x, y, x + 58, y + 48), fill='#111')
        draw.text((x + 29, y + 24), str(first + k), fill='#fff', font=font, anchor='mm')
    sheet.save(out, quality=85)


def draft(site, folder, ids):
    ids = ids or site.new
    if unknown := [i for i in ids if i not in site.photos]:
        sys.exit('Not in the atlas: ' + ', '.join(unknown))
    if not ids:
        sys.exit('No new photos.')
    if (folder / 'drafts.json').exists():
        sys.exit(f'{folder}/drafts.json is already there. Use another folder, so no draft is lost.')
    folder.mkdir(parents=True, exist_ok=True)
    drafts, noted = [], set()
    for n, i in enumerate(ids, 1):
        name = site.place(i)
        d = {'n': n, 'id': i, 'facts': site.facts(i), 'place': name, 'caption': ''}
        if site.needs_note(name) and name not in noted:   # one note a place, with its first photo
            noted.add(name)
            d['note'] = {'when': '', 'how': '', 'know': '', 'src': [], 'checked': ''}
        drafts.append(d)
    write(folder / 'drafts.json', drafts)
    for k in range(0, len(ids), 9):
        picture(site, ids[k:k + 9], k + 1, folder / f'photos-{k // 9 + 1}.jpg')
    print(f'{len(ids)} photos in {folder}/drafts.json. Look at each photo, then write its caption.')


def problems(site, d, places):
    """What is wrong with a draft. places: every place name on the site and in these drafts."""
    out, cap = [], d['caption'].strip()
    if d['id'] not in site.photos:
        return ['not in the atlas any more']
    if not cap:
        out.append('no caption')
    if len(cap) > MAX:
        out.append(f'caption is {len(cap)} characters, the limit is {MAX}')
    if re.search('[—–#@!]|https?:', cap):
        out.append('caption has a dash, hashtag, mention, exclamation mark or link')
    own = (d['place'] or '').lower()
    words = {w for name in places for w in re.findall(r"[A-Z][\w'-]{3,}", name)} - COMMON
    named = sorted(w for w in words if re.search(rf'\b{re.escape(w)}\b', cap) and w.lower() not in own)
    if named:
        out.append(f'caption names {", ".join(named)}, but the place is {d["place"] or "not known"}')
    if note := d.get('note'):
        if not d['place']:
            out.append('a place note needs a known place')
        for part, most in NOTE.items():
            text = (note.get(part) or '').strip()
            if not text and part != 'know':
                out.append(f'note has no "{part}"')
            if len(text) > most:
                out.append(f'note "{part}" is {len(text)} characters, the limit is {most}')
        if not note.get('src') or not all(u.startswith('https://') for u in note['src']):
            out.append('note has no source page (src)')
        if not re.fullmatch(r'20\d\d-\d\d', note.get('checked') or ''):
            out.append('note needs the month it was looked up (checked, like 2026-12)')
    return out


# words in place names that are not themselves a place
COMMON = {'Bridge', 'Castle', 'Park', 'Shrine', 'Pagoda', 'Garden', 'Falls', 'Lake', 'River', 'Tower', 'Mount', 'Level',
          'Line', 'Memorial', 'Peace', 'Flower', 'Square', 'Gorge', 'Seaside', 'Fireworks', 'Five', 'Lakes'}


def check(site, folder):
    drafts = read(folder / 'drafts.json')
    places = {*site.places['_pins'], *app_places(), *(d['place'] for d in drafts if d['place'])}
    bad = {d['n']: found for d in drafts if (found := problems(site, d, places))}
    for d in drafts:
        print(f"{d['n']}. {d['place'] or 'PLACE NOT KNOWN: ask the owner'}\n   {d['caption']}")
        for part in NOTE:
            if d.get('note', {}).get(part):
                print(f"   {part}: {d['note'][part]}")
        for line in bad.get(d['n'], []):
            print('   PROBLEM:', line)
    return drafts, bad


def app_places():
    pref = read(ROOT / 'app/data/prefectures.json')
    return [*pref, *(t for v in pref.values() for t in v.get('towns', []))]


def apply(site, folder, numbers):
    drafts, bad = check(site, folder)
    known = {str(d['n']) for d in drafts}
    if not numbers or set(numbers) - known - {'all'}:
        sys.exit('Give the numbers the owner approved, or all.')
    chosen = [d for d in drafts if 'all' in numbers or str(d['n']) in numbers]
    if stop := [d['n'] for d in chosen if d['n'] in bad]:
        sys.exit(f'Nothing changed: fix {stop} first.')
    if site.visit is None and any('note' in d for d in chosen):
        sys.exit(f'Nothing changed: {VISIT.relative_to(ROOT)} is not on the site yet, so the place notes have nowhere to go.')
    for d in chosen:
        pid, name = d['id'], d['place']
        site.captions['captions'][pid] = d['caption'].strip()
        if name and name != site.place(pid):
            site.places[pid] = name
            if pid in site.places['_check']:
                site.places['_check'].remove(pid)
        if 'note' in d and name not in site.visit:   # never over an entry that is already there
            site.visit[name] = {k: v for k, v in d['note'].items() if v} | {'ok': True}
        if pid not in site.captions['seen']:
            site.captions['seen'].append(pid)
    write(CAPTIONS, site.captions)
    if site.places != read(PLACES):
        write(PLACES, site.places)
    if any('note' in d for d in chosen):
        write(VISIT, site.visit)
    restore(site)
    print(f'{len(chosen)} put on the site. Now run tools/check_places.py, tools/share_pages.py and tools/og_pages.py.')


def restore(site):
    for pid, cap in site.captions['captions'].items():
        if pid in site.photos:
            site.photos[pid]['cap'] = cap
    write(GALLERY, site.gallery, separators=(',', ':'))


def main():
    cmd, *rest = sys.argv[1:] or ['list']
    site = Site()
    if cmd == 'list':
        print(f'{len(site.new)} new photos without a caption' + (': ' + ', '.join(site.new) if site.new else ''))
    elif cmd == 'restore':
        restore(site)
        print(f"{len(site.captions['captions'])} captions put back")
    elif cmd in ('draft', 'check', 'apply') and rest:
        folder = Path(rest[0]).resolve()
        if folder.is_relative_to(ROOT):
            sys.exit('Choose a folder outside the repository: it is public, and drafts are not approved yet.')
        if cmd == 'draft':
            draft(site, folder, rest[1:])
        elif cmd == 'check':
            sys.exit(bool(check(site, folder)[1]))
        else:
            apply(site, folder, rest[1:])
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
