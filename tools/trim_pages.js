// Runs after `next build` (see package.json). With inlineCss (next.config.mjs) Next.js puts the styles in
// each page three times: once in the <style> that is used, and twice more in the data React reads when it
// takes over the page. React keeps the <style> that is already there, so the spare copies are emptied.
// If Next.js changes how it writes that data, nothing matches: the page is left as it is, with a warning.
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'out');
const DATA = /<script>self\.__next_f\.push\((\[1,".*?"\])\)<\/script>/gs;
const escape = json => json.replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

let pages = 0, before = 0, after = 0;
for (const file of fs.readdirSync(OUT, { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const full = path.join(OUT, file), html = fs.readFileSync(full, 'utf8');
  const css = /<style data-precedence[^>]*>(.*?)<\/style>/s.exec(html)?.[1];
  if (!css) continue;                    // the small share pages have no React in them
  // the data comes in pieces that are joined before being read; a text in it is written T<bytes in hex>,<text>
  const data = [...html.matchAll(DATA)].map(m => JSON.parse(m[1])[1]).join('');
  // a page with a stylesheet of its own (the season books) has several, joined in its one <style>
  let kept = '', found = 0, from = 0;
  for (const m of data.matchAll(/T([0-9a-f]{3,}),/g)) {
    if (m.index < from) continue;        // inside a text already dealt with
    const start = m.index + m[0].length, text = Buffer.from(data.slice(start)).subarray(0, parseInt(m[1], 16)).toString();
    if (!css.includes(text)) continue;
    kept += data.slice(from, m.index) + 'T0,'; from = start + text.length; found++;
  }
  if (!found) { console.warn(`trim_pages: no spare styles found in ${file}`); continue; }
  const script = `<script>self.__next_f.push(${escape(JSON.stringify([1, kept + data.slice(from)]))})</script>`;
  let first = true;
  const out = html.replace(DATA, () => { const s = first ? script : ''; first = false; return s; });
  fs.writeFileSync(full, out);
  pages++; before += html.length; after += out.length;
}
console.log(`trim_pages: ${pages} pages, ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
