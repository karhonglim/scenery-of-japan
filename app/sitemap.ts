// sitemap.xml: every page, for search engines. GitHub Pages can't serve a robots.txt for a project site,
// so submit https://karhonglim.github.io/scenery-of-japan/sitemap.xml in Google Search Console instead.
import type { MetadataRoute } from 'next';
import { areas, SEASONS } from './data/photos';
import { SITE } from './components/sub/meta';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}places/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}landmarks/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}album/`, changeFrequency: 'monthly', priority: .7 },
    { url: `${SITE}where/`, changeFrequency: 'monthly', priority: .8 },
    { url: `${SITE}plan/`, changeFrequency: 'monthly', priority: .8 },
    ...areas().map(a => ({ url: `${SITE}places/${a.slug}/`, changeFrequency: 'monthly' as const, priority: .7 })),
    ...SEASONS.map(s => ({ url: `${SITE}seasons/${s.key}/`, changeFrequency: 'monthly' as const, priority: .7 })),
    ...SEASONS.map(s => ({ url: `${SITE}book/${s.key}/`, changeFrequency: 'monthly' as const, priority: .7 })),
  ];
}
