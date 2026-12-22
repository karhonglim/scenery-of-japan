// Structured data on the place pages, for search engines: where the page sits in the site, and who took each photo
// (Google shows the credit beside a photo in Google Images). The addresses are the ones in the page's <img src>.
import type { areas, Photo } from '../../data/photos';
import { SITE } from './meta';

export function placeLd(a: ReturnType<typeof areas>[number], hero: Photo) {
  const by = { '@type': 'Person', name: 'Lim Kar Hong' };
  const image = (file: string) => ({ '@type': 'ImageObject', contentUrl: SITE + file, creator: by, creditText: 'Lim Kar Hong', copyrightNotice: '© Lim Kar Hong' });
  const crumbs = [['Scenery of Japan', SITE], ['Places', `${SITE}places/`], [a.title || a.name, `${SITE}places/${a.slug}/`]];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
      image(`${hero.full}.jpg`), ...a.photos.map(p => image(`${p.mid}.jpg`)),
    ],
  };
}
