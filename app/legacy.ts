// Step 1 of the move to Next.js: the page is still the hand-written markup and scripts
// from the old index.html (in legacy/ and public/legacy/). Each section will move into
// a React component in turn; until then it is read from these files at build time.
import fs from 'node:fs';
import path from 'node:path';

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');

export const legacyBody = () => read('legacy/body.html');
export const legacyHead = (): { ld: string; avif: string; cover: string; search: string; fonts: string } => JSON.parse(read('legacy/head.json'));
