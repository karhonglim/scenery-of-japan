// /visit.json: the answers behind "Ask about this photo" (app/behaviour/ask.js), made at build time from
// app/data/visit.json. Only the entries Kar Hong has approved ("ok": true) go in; ASK_DRAFTS=1 adds the rest, for previews.
// Then what is known of the place in the year ahead (app/data/forecast.ts): the year, and a line for each season; also for places without an answer.
import { linesFor, ROWS, YEAR } from '../data/forecast';
import { answers } from '../data/visit';

export const dynamic = 'force-static';
export const GET = () => {
  const all = answers(), dates = (place: string) => { const l = linesFor(place); return l.length ? [[YEAR, ...l]] : []; };
  const rest = [...new Set(ROWS.flatMap(r => r.places))].filter(place => !all.has(place) && dates(place).length);
  return Response.json(Object.fromEntries([...[...all].map(([place, a]) => [place, [a.when, a.how, a.know || '', a.checked, ...dates(place)]] as const),
    ...rest.map(place => [place, ['', '', '', '', ...dates(place)]] as const)]));
};
