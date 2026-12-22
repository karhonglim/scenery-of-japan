// "Ask about this photo": when to go, how to get there and one thing worth knowing, on a sheet over the
// full-screen photo. The answers are written in advance (app/data/visit.json); a place without one has no button.
// Used by both full-screen viewers: atlas.js on the home page, viewer.js on the place, season and planner pages.
const B = '/scenery-of-japan', MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SEASON = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
let answers = null, sheet = null;
// asked for once, the first time a photo is opened; if it doesn't arrive, there is simply no button
const load = () => answers ||= fetch(`${B}/visit.json`).then(r => r.ok ? r.json() : {}).catch(() => { answers = null; return {}; });

function make() {
  sheet = document.createElement('dialog');
  sheet.className = 'ask'; sheet.setAttribute('aria-labelledby', 'ask-t');
  sheet.innerHTML = `<button type="button" class="ask-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg></button>
<div tabindex="-1"><h2 id="ask-t"></h2><p class="ask-r"></p><dl></dl><p class="ask-c"></p></div>`;
  document.body.appendChild(sheet);
  sheet.querySelector('.ask-x').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  // the photo underneath must not turn or close on a key meant for the sheet
  sheet.addEventListener('keydown', e => e.stopPropagation());
}

function open(place, [when, how, know, checked], season) {
  if (!sheet) make();
  const [name, ...rest] = place.split(', '), q = s => sheet.querySelector(s);
  if (season) sheet.dataset.now = season; else delete sheet.dataset.now;
  q('h2').textContent = name; q('.ask-r').textContent = rest.join(', '); q('.ask-r').hidden = !rest.length;
  q('dl').replaceChildren(...[['When should I go?', when], ['How do I get there?', how], ['Anything to know?', know]].filter(x => x[1]).flatMap(([a, b]) => {
    const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; return [dt, dd];
  }));
  const [y, m] = checked.split('-');
  q('.ask-c').textContent = `Checked in ${MONTHS[m - 1]} ${y}. Times and dates can change.`;
  sheet.showModal(); q('div').focus({ preventScroll: true }); sheet.scrollTop = 0;
  window.track?.('ask');
}

// Shows the button when the photo's place has an answer. month: 1 to 12, or season: its name (the sheet's paper)
export function ask(button, place, { month, season } = {}) {
  button.dataset.place = place; button.onclick = null;
  load().then(all => {
    if (button.dataset.place !== place) return;   // the photo has changed meanwhile
    const a = Object.hasOwn(all, place) ? all[place] : null;
    button.hidden = !a;
    if (a) button.onclick = () => open(place, a, season || SEASON[month - 1]);
  });
}
export const closeAsk = () => { if (sheet?.open) sheet.close(); };
