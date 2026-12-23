// Shared bits of the pages' metadata: the site address and the share images made by tools/og_pages.py.
import fs from 'node:fs';
import path from 'node:path';

export const SITE = 'https://karhonglim.github.io/scenery-of-japan/';

// public/og/<name>.jpg if tools/og_pages.py has made it, else the site's own share image
export function ogImage(name: string) {
  const f = `og/${name}.jpg`;
  return fs.existsSync(path.join(process.cwd(), 'public', f))
    ? { url: SITE + f, width: 1200, height: 630 }
    : { url: SITE + 'og.jpg?v=4', width: 1200, height: 630 };
}
