// Read at build time only: the rows of forecast.json, each with the place page it leads to.
import { areaOf, photos } from './photos';
import { ROWS, type Row } from './forecast';

export const rows = (): Row[] => ROWS.map(r => {
  const a = r.places.map(n => photos().find(p => p.label === n)).map(p => p && areaOf(p)).find(Boolean);
  return a ? { ...r, href: `/scenery-of-japan/places/${a.slug}/#go` } : r;
});
