// /fuji/: 24 views of Mount Fuji. Every photo of the mountain, laid on the last one as the visitor scrolls, with the summit always in the
// same place, in the order of the time of day. The photos are in app/data/piles.ts, the page itself in app/components/Pile.tsx.
import type { Metadata } from 'next';
import { PEOPLE } from '../data/books';
import { fuji } from '../data/piles';
import { PilePage } from '../components/Pile';
import { ogImage, SITE } from '../components/sub/meta';

const list = fuji(), first = list[0], last = list[list.length - 1];
const title = `${list.length} views of Mount Fuji`, url = `${SITE}fuji/`;
const description = `Mount Fuji in ${list.length} photos, from ${first.big} in the morning to the Milky Way at ${last.big}: from Enoshima, Hakone, Lake Kawaguchi and the Chureito Pagoda. Photos by Lim Kar Hong.`;
export const metadata: Metadata = {
  title: `${title} · Lim Kar Hong`, description, alternates: { canonical: url },
  openGraph: { type: 'article', url, title, description, images: [ogImage('fuji')] },
  twitter: { card: 'summary_large_image' },
};

export default function Fuji() {
  return <PilePage id="fuji" title={title} line="Two years of photographs, laid out as one day." still="The mountain never moves." list={list} deep={last.paper}
    sheet={`One day, ${first.big} to ${last.big}.\nTap a view to go back to it.`} next={['book/people', PEOPLE.name]} end={{ title: 'The next view is still to come', line: 'New photos go up on Instagram first.', where: 'fuji' }} />;
}
