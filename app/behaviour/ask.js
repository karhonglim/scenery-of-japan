// "More", the one button on a full-screen photo. It opens a sheet, on the paper of the photo's season, with when
// to go, how to get there and one thing worth knowing ("Ask about this photo"), then what a visitor can do with it
// (save, map, share, Story, Follow) and, in small print, how it was taken. The answers are written in advance
// (app/data/visit.json); a place without one shows the rest.
// Used by both full-screen viewers: atlas.js on the home page and /album/, viewer.js on the other pages.
import { B } from './root';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SEASON = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
let answers = null, sheet = null, on = 0;
// asked for once, the first time a photo is opened; if it doesn't arrive, the sheet simply has no answers
const load = () => answers ||= fetch(`${B}/visit.json`).then(r => r.ok ? r.json() : {}).catch(() => { answers = null; return {}; });

function make() {
  sheet = document.createElement('dialog');
  sheet.className = 'ask'; sheet.setAttribute('aria-labelledby', 'ask-t');
  sheet.innerHTML = `<button type="button" class="ask-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg></button>
<div tabindex="-1"><h2 id="ask-t"></h2><p class="ask-r"></p><dl></dl><div class="ask-do"></div><p class="ask-c"></p></div>`;
  document.body.appendChild(sheet);
  sheet.querySelector('.ask-x').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  // the photo underneath must not turn or close on a key meant for the sheet
  sheet.addEventListener('keydown', e => e.stopPropagation());
}

function open({ place, name, taken, month, season, actions, print }) {
  if (!sheet) make();
  const [title, ...rest] = (name || place).split(', '), q = s => sheet.querySelector(s), id = ++on;
  const now = season || SEASON[month - 1];
  if (now) sheet.dataset.now = now; else delete sheet.dataset.now;
  q('h2').textContent = title; q('.ask-r').textContent = rest.join(', '); q('.ask-r').hidden = !rest.length;
  const fill = ([when, how, know, checked] = []) => {
    q('dl').replaceChildren(...[['When should I go?', when], ['How do I get there?', how], ['Anything to know?', know]].filter(x => x[1]).flatMap(([a, b]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; return [dt, dd];
    }));
    const [y, m] = (checked || '').split('-');
    q('dl').hidden = !checked;
    // the small print: how the photo was taken (numbers stay with their units), and how fresh the answers are
    q('.ask-c').textContent = [taken && taken.replace(/ISO /g, 'ISO\u00a0').replace(/(\d) (mm|s)\b/g, '$1\u00a0$2'),
      checked && `Travel details checked in ${MONTHS[m - 1]} ${y}; times and dates can change`].filter(Boolean).map(x => x + '.').join(' ');
  };
  fill();
  q('.ask-do').replaceChildren(actions);
  if (!print) load().then(all => { if (id === on && Object.hasOwn(all, place)) { fill(all[place]); window.track?.('ask'); } });
  sheet.showModal(); q('div').focus({ preventScroll: true }); sheet.scrollTop = 0;
}

// Sets what the button opens. place: the photo's exact place name; name: what to call it when the place isn't known;
// taken: date, camera and settings in one line; month (1 to 12) or season: the sheet's paper; actions: an element;
// print: a photo on the Prints page, whose sheet is about the print and has no travel answers
export function ask(button, photo) {
  if (!photo.print) load();
  button.onclick = () => open(photo);
}
// "Ginzan Onsen, Yamagata": the place, then where it is, which goes on a smaller line of its own on phones (ask.css)
export const placeHtml = (label, esc) => {
  const [place, ...rest] = label.split(', ');
  return esc(place) + (rest.length ? `<i>, </i><small>${esc(rest.join(', '))}</small>` : '');
};
export const closeAsk = () => { if (sheet?.open) sheet.close(); };
