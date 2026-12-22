// /visit.json: the answers behind "Ask about this photo" (app/behaviour/ask.js), made at build time from
// app/data/visit.json. Only the entries Kar Hong has approved ("ok": true) go in; ASK_DRAFTS=1 adds the rest, for previews.
import { answers } from '../data/visit';

export const dynamic = 'force-static';
export const GET = () => Response.json(Object.fromEntries([...answers()].map(([place, a]) => [place, [a.when, a.how, a.know || '', a.checked]])));
