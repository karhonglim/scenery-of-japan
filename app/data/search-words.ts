// What the map's search finds besides place names: what is in season ("sakura", "snow"), Mount Fuji, people, and else the words in
// the photos' descriptions (alts.json: "train", "torii"). Loaded when the search box opens (app/behaviour/atlas.js).
import alts from './alts.json';
import { MOMENTS } from './moments';

/** name: how the result says it ("21 photos of cherry blossom"); q: the words that find it; ids: its photos; to: the page to go on to, and its link */
export type Topic = { name: string; q: string[]; ids: string[]; to: [string, string] };

// the words for each moment of moments.ts; the first of its keys leads to the season's page
const SEASONAL: [keys: string, name: string, q: string][] = [
  ['sakura early-sakura', 'cherry blossom', 'sakura, cherry blossom, cherry blossoms, cherry, cherry trees, hanami'],
  ['tulips', 'tulips', 'tulips, tulip'],
  ['nemophila', 'blue nemophila', 'nemophila, blue nemophila, blue flowers'],
  ['wisteria', 'wisteria', 'wisteria, wisterias'],
  ['roses', 'roses', 'roses, rose'],
  ['hydrangea', 'hydrangeas', 'hydrangea, hydrangeas, ajisai'],
  ['fireworks', 'fireworks', 'fireworks, firework, hanabi'],
  ['lilies', 'red spider lilies', 'red spider lilies, red spider lily, spider lilies, spider lily, lilies, higanbana'],
  ['kochia', 'red kochia', 'kochia, red kochia'],
  ['leaves', 'autumn leaves', 'autumn leaves, autumn, autumn colours, autumn colors, fall, fall leaves, fall colours, fall colors, red leaves, maple, maples, momiji, koyo'],
  ['snow', 'snow', 'snow, snowy, snow country, snowfall, yuki'],
];
/** Topic words that are also a town: alone they mean the topic ("sakura furusato" still finds the park in Sakura). */
export const TOWNS = ['sakura'];

/** piles: the photos of /fuji/ and /book/people/ (app/data/piles.ts), passed in by the page */
export const topics = (piles: { fuji?: string[]; people?: string[] }): Topic[] => [
  ...SEASONAL.map(([keys, name, q]) => {
    const list = keys.split(' ').map(k => MOMENTS.find(m => m.key === k)!);
    return { name, q: q.split(', '), ids: list.flatMap(m => m.ids), to: [`seasons/${list[0].season}/#${list[0].key}`, `${list[0].name}: when to go`] as [string, string] };
  }),
  { name: 'Mount Fuji', q: ['fuji', 'mount fuji', 'mt fuji', 'fujisan', 'fuji san', '24 views'], ids: piles.fuji || [], to: ['fuji/', 'See them as one day'] },
  { name: 'people', q: ['people', 'person', 'someone', 'someone in a big place'], ids: piles.people || [], to: ['book/people/', 'See them as one year'] },
];
/** what can be seen in a photo, in words */
export const about = (id: string) => (alts as Record<string, string>)[id] || '';
