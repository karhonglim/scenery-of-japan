// A season's book (/book/spring/ ...), ending on the next season. The photos are in app/data/books.ts.
import type { Metadata } from 'next';
import { BOOKS } from '../../data/books';
import { byId, pagePhotos, SEASONS, type Photo } from '../../data/photos';
import type { Season } from '../../data/moments';
import { B } from '../../components/sub/Shell';
import { Book } from '../../components/sub/Book';
import { KANJI, seasonSlide } from '../../components/sub/Cards';
import { ogImage, SITE } from '../../components/sub/meta';

export const dynamicParams = false;
export const generateStaticParams = () => SEASONS.map(s => ({ season: s.key }));
const pagesOf = (s: Season) => BOOKS[s].map(byId).filter((p): p is Photo => !!p);

export async function generateMetadata({ params }: { params: Promise<{ season: string }> }): Promise<Metadata> {
  const { season } = await params, s = SEASONS.find(x => x.key === season)!, n = pagesOf(s.key).length;
  const url = `${SITE}book/${s.key}/`, title = `${s.name} in Japan, in ${n} photos`;
  return {
    title: `${title} · Lim Kar Hong`, description: s.line, alternates: { canonical: url },
    openGraph: { type: 'article', url, title, description: s.line, images: [ogImage(`seasons-${s.key}`)] },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function SeasonBook({ params }: { params: Promise<{ season: string }> }) {
  const { season } = await params, at = SEASONS.findIndex(s => s.key === season), s = SEASONS[at];
  return <Book id={s.key} char={KANJI[s.key]} name={s.name} title={`${s.name} in Japan`} photos={pagesOf(s.key)} close={`${B}/#s-${s.key}-${seasonSlide(s.key).file}`}
    next={SEASONS[(at + 1) % 4].key} all={{ href: `${B}/seasons/${s.key}/`, text: `All ${pagePhotos(s.key).length + 1} photos` }} />;
}
