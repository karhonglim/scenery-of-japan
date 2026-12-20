// Counting visits and Follow taps (GoatCounter), on every page of the site: the home page starts it
// from app/components/Behaviour.tsx, the place, season and planner pages from SubBehaviour.tsx.
let started = false;
export function start() {
if (started) return; started = true;
/* ---------- counting visits and Follow taps (GoatCounter) ----------
   Off until a GoatCounter site code is put in <meta name="goatcounter" content="...">.
   No cookies, nothing personal: it counts page views and named events only. */
const gc = (document.querySelector('meta[name="goatcounter"]')?.content || '').trim();
const queue = [];
window.track = name => {
  if (!gc) return;
  if (window.goatcounter?.count) window.goatcounter.count({ path: name, title: name, event: true });
  else queue.push(name);
};
// Tagged links (?ref=instagram, ?ref=ig-story...) show up in GoatCounter as where visitors came from.
// Page views are counted without the tag, so they all add up under one page.
const ref = (new URLSearchParams(location.search).get('ref') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
if (gc) {
  window.goatcounter = { path: p => p.split('?')[0] };   // events keep their own names
  if (ref) window.track('from-' + ref);
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${gc}.goatcounter.com/count`;
  s.onload = () => queue.splice(0).forEach(window.track);
  document.head.appendChild(s);
}
// Once counted, tidy the address so a visitor who copies it doesn't pass the tag on.
// (this script starts once the page is on screen, which can be after the page has finished loading)
const tidy = () => setTimeout(() => {
  history.replaceState(history.state, '', location.pathname + location.hash);
}, 2000);
if (ref) { if (document.readyState === 'complete') tidy(); else addEventListener('load', tidy, { once: true }); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="instagram.com/lim.karhong"]');
  if (a) window.track('follow-' + (a.dataset.where || 'link'));
  if (e.target.closest('a[data-ig]')) window.track('ig-post');   // a post in "Latest on Instagram"
}, true);
}
