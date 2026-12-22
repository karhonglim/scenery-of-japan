// Trip list: visitors save the places they want to visit, then open them in Google Maps
// or share the list. Kept on the visitor's own device (localStorage); nothing is sent anywhere
// except the named counts below (GoatCounter: trip-save, trip-open, trip-route, trip-share ...).
// Started by app/components/Behaviour.tsx once React has taken over the page.
import SIMILAR from '../data/similar.json';   // hidden photo id -> the similar photo shown instead
export function start() {
(() => {
const $ = id => document.getElementById(id);
const KEY = 'trip-list';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const track = name => window.track?.(name);
const say = text => window.toast?.(text);

function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; }
  catch (e) { return []; }
}
function store(ids) { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) {} }

function setup() {
  const A = window.atlasData;
  if (!A) return;
  const byId = new Map(A.photos.map(p => [p.id, p]));
  const placed = p => p && !p.sample && (p.where || p.lat != null);
  // a saved photo that has since been hidden becomes the similar one shown in its place
  const known = list => [...new Set(list.map(id => SIMILAR[id] || id))].filter(id => byId.has(id));
  let ids = known(load());
  let shared = null;            // ids from a shared link, shown until saved or closed
  const dlg = $('trip'), pill = $('trippill');

  /* ---------- the save buttons in the map viewer and the full-screen photo ---------- */
  function paintButtons() {
    const p = byId.get(A.selId());
    for (const b of document.querySelectorAll('.tripsave')) {
      b.hidden = !placed(p);
      const on = !!p && ids.includes(p.id);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? '✓ In your trip' : '+ Save to trip';
    }
    pill.hidden = !ids.length;
    $('tripn').textContent = ids.length;
  }
  function toggle() {
    const p = byId.get(A.selId());
    if (!placed(p)) return;
    if (ids.includes(p.id)) { ids = ids.filter(x => x !== p.id); say('Removed from your trip list'); track('trip-remove'); }
    else {
      ids.push(p.id); navigator.vibrate?.(8); track('trip-save');
      say(ids.length === 1 ? 'Saved. Your trip list is at the bottom of the screen' : 'Saved to your trip list');
      pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
    }
    store(ids); paintButtons(); if (dlg.open) draw();
  }
  document.querySelectorAll('.tripsave').forEach(b => b.addEventListener('click', toggle));
  addEventListener('atlas-select', paintButtons);

  /* ---------- the list ---------- */
  // one row per place; a place saved from several photos shows the first and the count
  function places(list) {
    const m = new Map();
    for (const id of list) {
      const p = byId.get(id); if (!placed(p)) continue;
      const k = A.label(p);
      if (!m.has(k)) m.set(k, { name: k, ps: [] });
      m.get(k).ps.push(p);
    }
    return route([...m.values()]);
  }
  // nearest next stop, starting from the first place saved, so the list reads as a route
  function route(rows) {
    const pos = r => { const p = r.ps.find(q => q.lat != null); return p ? [p.lat, p.lon] : null; };
    const have = rows.filter(pos), none = rows.filter(r => !pos(r));
    if (have.length < 3) return rows;
    const out = [have.shift()];
    while (have.length) {
      const [a, b] = pos(out[out.length - 1]);
      let best = 0, bd = Infinity;
      have.forEach((r, i) => { const [c, d] = pos(r), dd = (c - a) ** 2 + ((d - b) * Math.cos(a * Math.PI / 180)) ** 2; if (dd < bd) { bd = dd; best = i; } });
      out.push(have.splice(best, 1)[0]);
    }
    return out.concat(none);
  }
  const stop = p => p.approx || p.lat == null ? p.where : p.lat.toFixed(5) + ',' + p.lon.toFixed(5);
  function when(r) {
    const ms = [...new Set(r.ps.filter(p => p.time != null && !p.timeGuess).map(p => new Date(p.time + 9 * 3600e3).getUTCMonth()))].sort((a, b) => a - b);
    return ms.length ? 'Photographed in ' + ms.map(m => MONTHS[m]).join(' and ') : '';
  }

  function draw() {
    const list = shared || ids, rows = places(list), esc = A.esc;
    $('triph').textContent = shared ? 'A shared trip list' : 'Your trip list';
    $('tripsum').textContent = rows.length
      ? `${rows.length} place${rows.length === 1 ? '' : 's'}${rows.length > 2 ? ', in route order' : ''}.`
      : 'Nothing saved yet. Tap “+ Save to trip” on any photo to add its place here.';
    $('triplist').innerHTML = rows.map(r => {
      const p = r.ps[0], n = r.ps.length;
      return `<li><button class="tthumb" type="button" data-open="${esc(p.id)}" aria-label="View ${esc(r.name)}" style="background:${esc(p.sw || '#ccc')}"><img src="${esc(p.turl)}" alt="" loading="lazy"></button>
        <div><b>${esc(r.name)}</b><span>${esc(when(r))}${n > 1 ? `${when(r) ? ' · ' : ''}${n} photos` : ''}</span>
        <p><a href="${esc(A.gmap(p))}" target="_blank" rel="noopener" data-maps>Google Maps</a>${shared ? '' : `<button type="button" class="quiet" data-drop="${esc(r.name)}">Remove</button>`}</p></div></li>`;
    }).join('');
    // a Google Maps route takes 10 stops at most
    const stops = rows.slice(0, 10).map(r => stop(r.ps[0]));
    const ra = $('triproute');
    ra.hidden = rows.length < 2;
    if (stops.length > 1) {
      const u = new URL('https://www.google.com/maps/dir/');
      u.searchParams.set('api', '1');
      u.searchParams.set('origin', stops[0]);
      u.searchParams.set('destination', stops[stops.length - 1]);
      if (stops.length > 2) u.searchParams.set('waypoints', stops.slice(1, -1).join('|'));
      ra.href = u.href;
    }
    $('tripnote').textContent = rows.length > 10 ? 'The Google Maps route covers the first 10 places.' : '';
    $('tripshare').hidden = !!shared || !rows.length;
    $('tripclear').hidden = !!shared || !rows.length;
    $('tripkeep').hidden = !shared;
  }

  function open(how) {
    $('toast')?.classList.remove('show');
    draw();
    if (!dlg.open) dlg.showModal();
    track(how);
  }
  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => {
    if (shared) { shared = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  });
  pill.addEventListener('click', () => open('trip-open'));
  $('tripx').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });   // tap outside the sheet

  $('triplist').addEventListener('click', e => {
    const o = e.target.closest('[data-open]'), d = e.target.closest('[data-drop]'), m = e.target.closest('[data-maps]');
    if (m) track('trip-maps');
    if (o) { close(); A.openLb(o.dataset.open, (shared || ids).map(id => byId.get(id)).filter(Boolean)); }
    if (d) {
      const name = d.dataset.drop;
      ids = ids.filter(id => A.label(byId.get(id)) !== name);
      store(ids); paintButtons(); draw(); track('trip-remove');
    }
  });
  $('triproute').addEventListener('click', () => track('trip-route'));
  $('tripclear').addEventListener('click', () => {
    if (!confirm('Clear your whole trip list?')) return;
    ids = []; store(ids); paintButtons(); draw(); track('trip-clear');
  });
  $('tripshare').addEventListener('click', async () => {
    const b = $('tripshare');
    const url = new URL('#trip-' + ids.join('.'), location.href.split('#')[0]).href;
    track('trip-share');
    if (navigator.share) { try { await navigator.share({ title: 'My Japan trip list · Lim Kar Hong', url }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } catch (e) { b.textContent = 'Copy failed'; }
    setTimeout(() => { b.textContent = 'Share list'; }, 2000);
  });
  $('tripkeep').addEventListener('click', () => {
    const add = shared.filter(id => !ids.includes(id));
    ids = ids.concat(add); store(ids);
    shared = null; paintButtons(); draw(); track('trip-shared-save');
    say(add.length ? `Added ${add.length} to your trip list` : 'They were already in your trip list');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  });

  // a link ending in #trip-ID.ID.ID opens someone's shared list
  function fromHash() {
    const m = /^#trip-([a-z0-9.]+)$/i.exec(location.hash);
    if (!m) return;
    const list = known(m[1].split('.'));
    if (!list.length) return;
    shared = list; open('trip-shared-open');
  }
  addEventListener('hashchange', fromHash);
  fromHash();
  paintButtons();
}
if (window.atlasData) setup(); else addEventListener('atlas-ready', setup, { once: true });
})();
}
