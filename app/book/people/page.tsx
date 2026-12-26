// The book of one small person in a big, quiet place (/book/people/). The photos are in app/data/books.ts; the season pages and the menu lead here.
import type { Metadata } from 'next';
import { PEOPLE } from '../../data/books';
import { byId, type Photo } from '../../data/photos';
import { seasonOfMonth } from '../../data/moments';
import { B } from '../../components/sub/Shell';
import { Book } from '../../components/sub/Book';
import { ogImage, SITE } from '../../components/sub/meta';

const photos = PEOPLE.ids.map(byId).filter((p): p is Photo => !!p);
const url = `${SITE}book/people/`;

export const metadata: Metadata = {
  title: `${PEOPLE.name}: ${photos.length} photos of Japan · Lim Kar Hong`, description: PEOPLE.line, alternates: { canonical: url },
  openGraph: { type: 'article', url, title: PEOPLE.name, description: PEOPLE.line, images: [ogImage('book-people')] },
  twitter: { card: 'summary_large_image' },
};

export default function PeopleBook() {
  // it ends on the season it is now in Japan (the site is built every night)
  const now = seasonOfMonth(new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1);
  return <Book id="people" char={PEOPLE.char} name={PEOPLE.name} title={PEOPLE.name} photos={photos} close={`${B}/`} back next={now} all={{ href: `${B}/places/`, text: 'All places' }} />;
}
