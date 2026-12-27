// sitemap.xml: every page and the photos on it, for search engines. GitHub Pages can't serve a robots.txt for a project site,
// so submit https://karhonglim.github.io/scenery-of-japan/sitemap.xml in Google Search Console instead.
import type { MetadataRoute } from 'next';
import { BOOKS } from './data/books';
import { fuji, people } from './data/piles';
import { areas, pagePhotos, SEASONS } from './data/photos';
import { SITE } from './components/sub/meta';

export const dynamic = 'force-static';

// the addresses in the pages' <img src>
const mid = (list: { mid: string }[]) => list.map(p => `${SITE}${p.mid}.jpg`);

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}places/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}album/`, changeFrequency: 'monthly', priority: .7 },
    { url: `${SITE}where/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}plan/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}forecast/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}fuji/`, images: mid(fuji().map(v => v.p)), changeFrequency: 'monthly', priority: .8 },
    ...areas().map(a => ({ url: `${SITE}places/${a.slug}/`, images: mid(a.photos), changeFrequency: 'monthly' as const, priority: .7 })),
    ...SEASONS.map(s => ({ url: `${SITE}seasons/${s.key}/`, images: mid(pagePhotos(s.key)), changeFrequency: 'monthly' as const, priority: .7 })),
    ...SEASONS.map(s => ({ url: `${SITE}book/${s.key}/`, images: BOOKS[s.key].map(id => `${SITE}gallery/full/${id}.jpg`), changeFrequency: 'monthly' as const, priority: .7 })),
    { url: `${SITE}book/people/`, images: mid(people().map(v => v.p)), changeFrequency: 'monthly', priority: .7 },
  ];
}
