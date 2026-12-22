// /prints/: twelve photos to hang at home. A tap opens the photo full screen (app/behaviour/viewer.js), where the
// button under it opens the print's own sheet (#print-do below) instead of "More".
// Nothing is sold on this site: GitHub Pages doesn't allow it. People ask in the Instagram chat.
import type { Metadata } from 'next';
import { altOf, byId, short } from '../data/photos';
import { BIG, CHAT, SIZES, WALL } from '../data/prints';
import { Message } from '../components/sub/Message';
import { B, Page } from '../components/sub/Shell';
import { ogImage, SITE } from '../components/sub/meta';
import { Pic, tileData } from '../components/sub/Tiles';
import '../prints.css';

const title = 'Prints of Japan · Photos by Lim Kar Hong';
const description = 'Twelve photos of Japan to hang at home: Mount Fuji at dusk, a train over the sea, blossom, maples and snow.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}prints/` },
  openGraph: { type: 'website', url: `${SITE}prints/`, title: 'Prints of Japan', description, images: [ogImage('prints')] },
  twitter: { card: 'summary_large_image' },
};

function Print({ id, eager }: { id: string; eager: boolean }) {
  const p = byId(id);
  if (!p) throw new Error(`prints.ts: no photo ${id}`);
  const [, ...rest] = p.label.split(', '), big = p.ar > 1 || BIG.includes(id);
  return (
    <figure className={big ? 'pr big' : 'pr'} style={{ '--ar': +p.ar.toFixed(3) } as React.CSSProperties}>
      <button type="button" {...tileData(p)} data-print="" aria-label={`See the print: ${altOf(p)}`} style={{ background: p.sw }}>
        <Pic p={p} eager={eager} />
      </button>
      <figcaption>{short(p.label)}<small>{rest.join(', ')}</small></figcaption>
    </figure>
  );
}

const Sizes = () => (
  <ul className="pr-sizes">
    {SIZES.map(s => <li key={s.name}><b>{s.name}</b><span>{s.cm}</span><span>¥{s.yen.toLocaleString('en')}</span></li>)}
  </ul>
);

const OTHER = `Hi! I’d like a print of another photo on your site.
The photo:
Size (A3 or A2):
My country: `;

export default function Prints() {
  return (
    <Page>
      <div className="pg-in prints">
        <header>
          <h1>Prints</h1>
          <p>Twelve of my photos, to hang at home.</p>
        </header>
        <div className="pr-wall" data-group="prints">
          {WALL.map((row, r) => <div className="pr-row" key={r}>{row.map((id, i) => <Print key={id} id={id} eager={!r && !i} />)}</div>)}
        </div>
        <section className="pr-terms" aria-labelledby="prh">
          <h2 id="prh">How to get one</h2>
          <p>Tap a photo, then “Get this print”. In our Instagram chat, tell me the size and your country, and I’ll send you a link to pay.</p>
          <Sizes />
          <p>Matte art paper with a white margin, unframed. Postage in Japan is included; for other countries it’s added before you pay.</p>
          <div className="pr-more">
            <h3>A different photo?</h3>
            <p>Tell me which one, and I’ll check whether it can be printed.</p>
            <Message event="print-other" text={OTHER}>Ask for another photo</Message>
          </div>
          <p>Need a photo for a hotel, a magazine or a campaign? <a href={`${B}/work/`}>Work with me</a></p>
        </section>
        {/* moved onto the sheet by viewer.js, which fills in the photo's name */}
        <div hidden>
          <div id="print-do" className="one">
            <Sizes />
            <a className="pg-follow" href={CHAT} target="_blank" rel="noopener">Ask for this print</a>
            <p role="status">Copies a message for you to paste in our Instagram chat.</p>
          </div>
        </div>
      </div>
    </Page>
  );
}
