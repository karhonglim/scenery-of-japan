// /book/people/: one small person in a big, quiet place, through a year. The photos land on each other as the visitor scrolls, with the person
// always in the same place. The photos are in app/data/piles.ts, the page itself in app/components/Pile.tsx, its name in app/data/books.ts.
// The season pages and the menu lead here. Until December 2026 it was a book to swipe, like the season books, and it kept its address.
import type { Metadata } from 'next';
import { PEOPLE } from '../../data/books';
import { fuji, people } from '../../data/piles';
import { PilePage } from '../../components/Pile';
import { ogImage, SITE } from '../../components/sub/meta';

const list = people(), url = `${SITE}book/people/`;
export const metadata: Metadata = {
  title: `${PEOPLE.name}: ${list.length} photos of Japan · Lim Kar Hong`, description: PEOPLE.line, alternates: { canonical: url },
  openGraph: { type: 'article', url, title: PEOPLE.name, description: PEOPLE.line, images: [ogImage('book-people')] },
  twitter: { card: 'summary_large_image' },
};

export default function People() {
  return <PilePage id="people" title={PEOPLE.name} line="Two years of photographs, laid out as one." still="The person never moves." list={list}
    sheet={"One year, April to April.\nTap a photo to go back to it."} next={['fuji', `${fuji().length} views of Mount Fuji`]} end={{ title: 'See each season as it arrives', line: 'New photos go up on Instagram first.', where: 'book-people' }} />;
}
