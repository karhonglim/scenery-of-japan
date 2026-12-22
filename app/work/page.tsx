// /work/: for hotels, towns, magazines and brands. Two offers, and what to put in the first message.
// The photos are examples of the kind of picture, not of past clients: don't name any that aren't real.
import type { Metadata } from 'next';
import { altOf, areas, byId, photos, short, type Photo } from '../data/photos';
import { EMAIL, WORK } from '../data/prints';
import { Hero } from '../components/sub/Hero';
import { Message, Todo } from '../components/sub/Message';
import { B, Page } from '../components/sub/Shell';
import { ogImage, SITE } from '../components/sub/meta';
import { Pic, tileData } from '../components/sub/Tiles';
import '../prints.css';

const title = 'Work with me · Lim Kar Hong, photographer in Japan';
const description = 'Photos of Japan for hotels, towns, magazines and campaigns: have your place photographed, or license a photo I already have.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${SITE}work/` },
  openGraph: { type: 'website', url: `${SITE}work/`, title: 'Work with me', description, images: [ogImage('work')] },
  twitter: { card: 'summary_large_image' },
};

const get = (id: string) => { const p = byId(id); if (!p) throw new Error(`prints.ts: no photo ${id}`); return p; };

function Shots({ list }: { list: Photo[] }) {
  return (
    <div className="wk-shots">
      {list.map(p => (
        <button key={p.id} type="button" {...tileData(p)} aria-label={`Open ${altOf(p)}`} style={{ '--ar': +p.ar.toFixed(3), background: p.sw } as React.CSSProperties}><Pic p={p} /></button>
      ))}
    </div>
  );
}

const START = `Hi! I’d like to work with you.
The place or photo:
The dates:
Where the photos will be used: `;

export default function Work() {
  const hero = get(WORK.hero);
  return (
    <Page>
      <Hero first={`gallery/first/${hero.id}.avif`} color={hero.sw}>
        <Pic p={hero} size="hero" eager />
        <div className="pg-in">
          <h1>Work with me</h1>
          <p>Photos of Japan for hotels, towns, magazines and campaigns.</p>
        </div>
        <span className="pg-cred">{short(hero.label)}</span>
      </Hero>
      <div className="pg-in work">
        <section className="wk-offer">
          <Shots list={WORK.place.map(get)} />
          <div>
            <h2>Your place, photographed</h2>
            <p>For hotels, inns, towns and tourism boards. We choose the season your place looks its best, and I come and photograph it.</p>
          </div>
        </section>
        <section className="wk-offer">
          <Shots list={WORK.licence.map(get)} />
          <div>
            <h2>A photo I already have</h2>
            <p>For magazines, books, websites and campaigns. Choose from {photos().length} photos, and I’ll license the one you need.</p>
            <a href={`${B}/places/`}>See the photos from {areas().length} places</a>
          </div>
        </section>
      </div>
      <section className="wk-write" aria-labelledby="wkh">
        <div className="pg-in">
          <h2 id="wkh">Tell me three things</h2>
          <ul>
            <li>The place, or the photo you like</li>
            <li>Your dates</li>
            <li>Where the photos will be used</li>
          </ul>
          <div>
            <Message event="work-message" text={START}>Message me on Instagram</Message>
            <p>{EMAIL ? <a href={`mailto:${EMAIL}`}>{EMAIL}</a> : <Todo>Email address, if you want one here</Todo>}</p>
          </div>
        </div>
      </section>
    </Page>
  );
}
