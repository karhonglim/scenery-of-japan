// The top of a place or season page: its photo, whole, and its name. On phones the photo runs from edge to edge with only the
// name on it, in English and in Japanese; the words follow on the paper. Wider screens open like a book: the words on the left
// page, the photo on the right one. The photo's tiny copy (tools/avif.py, about 6 to 12 KB) shows at once, a little soft, until
// the full photo has arrived over it.
import fs from 'node:fs';
import path from 'node:path';
import { B } from './Shell';

// The photos below wait for the big photo, or for the first scroll, so they never slow it down. While they
// wait their images are display:none (pages.css), which keeps the browser from fetching lazy images; the tiles keep
// their size and colour. Without scripts nothing waits.
const HOLD = `(()=>{const d=document.documentElement,i=document.currentScript.parentNode.querySelector('img');if(!i||i.complete)return;
d.dataset.hold='';const go=()=>{delete d.dataset.hold};for(const e of ['load','error'])i.addEventListener(e,go,{once:true});addEventListener('scroll',go,{once:true,passive:true})})()`;

/** photo: the picture. ar: its width divided by its height. first: the tiny copy, inside public/. open: what the full-screen viewer needs (tileData),
 *  when the photo is in the atlas. vt: the view-transition-name it shares with the card that leads here (Cards.tsx).
 *  char: the name in Japanese. left: on phones it stands on the left, clear of what the photo shows. children: the words. */
export function Hero({ photo, ar, first, color, open, vt, title, char, left, children }: {
  photo: React.ReactNode; ar: number; first: string; color: string; open?: Record<string, string | undefined>; vt: string;
  title: React.ReactNode; char: string; left?: boolean; children: React.ReactNode;
}) {
  const url = fs.existsSync(path.join(process.cwd(), 'public', first)) ? `${B}/${first}` : null;
  return (
    <section className={left ? 'pg-hero left' : 'pg-hero'} style={{ '--ar': +ar.toFixed(3), '--hero-c': color, '--vt': vt } as React.CSSProperties}>
      {url && <link rel="preload" as="image" type="image/avif" href={url} fetchPriority="high" />}
      <div className="pg-cover">
        {open ? <button type="button" className="pg-pic" {...open} style={url ? { backgroundImage: `url(${url})` } : undefined}>{photo}</button>
          : <div className="pg-pic" style={url ? { backgroundImage: `url(${url})` } : undefined}>{photo}</div>}
        {title}
        <span className={char.length > 1 ? 'pg-char' : 'pg-char pg-one'} lang="ja" aria-hidden="true">{char}</span>
      </div>
      <div className="pg-words">{children}</div>
      <script dangerouslySetInnerHTML={{ __html: HOLD }} />
    </section>
  );
}
