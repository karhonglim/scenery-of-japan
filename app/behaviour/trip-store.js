// The trip list as it is kept on the visitor's own device: a list of photo ids. The list itself is on the home page and
// /album/ (trip.js); the other pages can add to it (viewer.js).
const KEY = 'trip-list';
export function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; }
  catch (e) { return []; }
}
export function store(ids) { try { localStorage.setItem(KEY, JSON.stringify(ids)); return true; } catch (e) { return false; } }
