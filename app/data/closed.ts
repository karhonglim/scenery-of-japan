// Places that can't be seen the way the photo shows them, for now or after a day of the year. "Where should I go?" and the
// trip planner leave them out by themselves, and take them back when the date has passed (the site is built every night).
// The names are the exact ones in public/places.json. The same facts for visitors are in forecast.json and visit.json.

/** Closed until this day: the last day that a visit is no use. */
export const CLOSED: Record<string, string> = {
  'Sakura Furusato Square, Sakura, Chiba': '2029-03-31',   // rebuilding, tulip festival on hold
};
/** Only there between these days of the year (month-day). */
export const ONLY: Record<string, [string, string]> = {
  'Roppongi Keyakizaka, Tokyo': ['11-01', '12-25'],        // trees in lights
  'Fireworks over Odaiba, Tokyo': ['12-01', '12-26'],      // Saturdays in December
  'Lake Suwa, Nagano': ['08-01', '08-15'],                 // fireworks on 15 August
  'Katakai fireworks, Ojiya, Niigata': ['09-01', '09-12'],
};

const DAY = 864e5, md = (iso: string) => iso.slice(5);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Is there a day from one date to the other ('2027-04-10') on which it is there to see? */
export function openOn(label: string, from: string, to: string) {
  const shut = CLOSED[label], only = ONLY[label];
  if (!shut && !only) return true;
  for (let t = Date.parse(from); t <= Date.parse(to); t += DAY) {
    const d = iso(t);
    if ((!shut || d > shut) && (!only || (md(d) >= only[0] && md(d) <= only[1]))) return true;
  }
  return false;
}
/** Is it there to see the next time this month comes round, or in what is left of it? today: '2026-12-27' in Japan */
export function openIn(label: string, month: number, today: string) {
  const [y, m] = today.split('-').map(Number), year = month < m ? y + 1 : y;
  const first = iso(Date.UTC(year, month - 1, 1)), last = iso(Date.UTC(year, month, 0));
  return openOn(label, first > today ? first : today, last);
}
