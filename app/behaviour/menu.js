// The menu: a sheet with the rest of the site (SiteMenu in app/components/Nav.tsx), opened from the bar.
let started = false;
export function start() {
  if (started) return; started = true;
  const menu = document.getElementById('menu'), button = document.getElementById('menuopen');
  if (!menu || !button) return;
  button.addEventListener('click', () => {
    menu.showModal(); menu.querySelector('div').focus({ preventScroll: true }); menu.scrollTop = 0;
    window.track?.('menu');
  });
  // closes on the cross, on a tap outside, and on a link, so that Back doesn't return to an open menu
  menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('.ask-x, a')) menu.close(); });
  window.taps?.('#menuopen');   // a tap that came too early (TAPS in app/head.ts)
}
