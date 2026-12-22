// Read at build time only: what tools/instagram.py fetched during the GitHub Actions build (public/ig/latest.json, not committed).
import fs from 'node:fs';
import path from 'node:path';

const FOLLOWERS = 4700;   // shown when the build has no number from Instagram

/** "4,700+": the number of followers, rounded down to the hundred */
export function followers() {
  let n = FOLLOWERS;
  try {
    const got = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'ig', 'latest.json'), 'utf8')).followers;
    if (Number.isInteger(got) && got >= 100) n = got;
  } catch {}
  return `${(Math.floor(n / 100) * 100).toLocaleString('en-US')}+`;
}
