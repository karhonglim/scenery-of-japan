// The big photo at the top of a place or season page. Its tiny copy (tools/avif.py, about 6 to 12 KB) shows at once,
// a little soft, until the full photo (the <img> inside) has arrived over it.
import fs from 'node:fs';
import path from 'node:path';
import { B } from './Shell';

// The rows of photos below wait for the big photo, or for the first scroll, so they never slow it down. While they
// wait their images are display:none (pages.css), which keeps the browser from fetching lazy images; the tiles keep
// their size and colour. Without scripts nothing waits.
const HOLD = `(()=>{const d=document.documentElement,i=document.currentScript.parentNode.querySelector('img');if(!i||i.complete)return;
d.dataset.hold='';const go=()=>{delete d.dataset.hold};for(const e of ['load','error'])i.addEventListener(e,go,{once:true});addEventListener('scroll',go,{once:true,passive:true})})()`;

/** first: the tiny copy, inside public/. pos: the part of the photo to keep in view, the same as the <img> has. */
export function Hero({ first, color, pos, children }: { first: string; color: string; pos?: string; children: React.ReactNode }) {
  const url = fs.existsSync(path.join(process.cwd(), 'public', first)) ? `${B}/${first}` : null;
  return (
    <section className="pg-hero" style={{ '--hero-c': color, ...(url ? { backgroundImage: `url(${url})`, backgroundPosition: pos } : {}) } as React.CSSProperties}>
      {url && <link rel="preload" as="image" type="image/avif" href={url} fetchPriority="high" />}
      {children}
      <script dangerouslySetInnerHTML={{ __html: HOLD }} />
    </section>
  );
}
