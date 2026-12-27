// One small season as a picture for an Instagram Story (1080 x 1920): the cover's page, or with born: true, a visitor's own.
// page: its <section> on the cover, which has the photo, the words and the colours. Draws on a canvas and returns it.
// Instagram covers the top and bottom 250 px or so with its own buttons, so the words stay clear of them.
const W = 1080, H = 1920, IN = 84;
const fam = (el, v, alt) => getComputedStyle(el).getPropertyValue(v).trim() || alt;
const photo = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function wrapped(x, text, max) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (!line || x.measureText(t).width <= max) line = t; else { out.push(line); line = w; } }
  out.push(line);
  return out;
}
// lines of about the same length, so no word is left alone on the last one
function balanced(x, text, max) {
  const n = wrapped(x, text, max).length;
  while (max > 300 && wrapped(x, text, max - 20).length === n) max -= 20;
  return wrapped(x, text, max);
}
const see = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');

export async function drawSeason(canvas, page, born) {
  const mine = canvas.drawing = {};                         // a newer drawing on the same canvas wins
  const [name, line, dates] = [...page.querySelector('.cap').children].map(e => e.textContent), ja = page.querySelector('.ko').textContent;
  const hero = document.getElementById('hero'), serif = fam(document.documentElement, '--mincho', 'serif'), sans = fam(document.documentElement, '--mplus', 'sans-serif'), kanji = fam(hero, '--names72', 'serif');
  const ink = page.style.getPropertyValue('--ct').trim(), shade = page.style.getPropertyValue('--cs').trim(), el = page.querySelector('img');
  await Promise.all([document.fonts?.load(`500 90px ${serif}`), document.fonts?.load(`500 36px ${sans}`), document.fonts?.load(`500 120px ${kanji}`, ja)].map(p => p?.catch(() => {})));
  const avif = await window.avifOk;
  const im = el && await photo(el.dataset.src.replace(/\.jpg$/, avif ? '.avif' : '.jpg')).catch(() => photo(el.dataset.src));
  if (canvas.drawing !== mine) return null;
  canvas.width = W; canvas.height = H;
  const x = canvas.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.fillStyle = shade; x.fillRect(0, 0, W, H);
  if (im) {
    const k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k, pos = parseFloat(el.style.objectPosition || '50') / 100, up = parseFloat(page.style.getPropertyValue('--up') || 0) / 100 * H;
    x.drawImage(im, (W - w) * pos, (H - h) / 2 - up, w, h);
    const foot = x.createLinearGradient(0, H, 0, 880);
    foot.addColorStop(0, see(shade, .95)); foot.addColorStop(.5, see(shade, .8)); foot.addColorStop(.72, see(shade, .5)); foot.addColorStop(1, see(shade, 0));
    x.fillStyle = foot; x.fillRect(0, 880, W, H - 880);
    x.save(); x.translate(W, 330); x.scale(1, 1.9);
    const side = x.createRadialGradient(0, 0, 0, 0, 0, 430);
    side.addColorStop(0, see(shade, .72)); side.addColorStop(1, see(shade, 0));
    x.fillStyle = side; x.fillRect(-430, -430, 430, 860); x.restore();
  } else {                                                  // a blank page: the corners that wait for a print
    const w = 640, h = 853, l = IN, t = 270, c = 74;
    x.globalAlpha = .17; x.fillStyle = ink;
    for (const [a, b, p, q] of [[l, t, 1, 1], [l + w, t, -1, 1], [l, t + h, 1, -1], [l + w, t + h, -1, -1]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + c * p, b); x.lineTo(a, b + c * q); x.fill(); }
    x.globalAlpha = 1;
  }
  x.fillStyle = ink; x.textBaseline = 'alphabetic';
  if (im) { x.shadowColor = shade; x.shadowBlur = 26; }
  // the Japanese name, downwards
  x.font = `500 118px ${kanji}, serif`; x.textAlign = 'center';
  [...ja].forEach((c, k) => x.fillText(c, W - IN - 59, 372 + k * 129));
  // the words, up from the foot
  x.textAlign = 'left';
  x.font = `500 96px ${serif}, serif`;
  const say = balanced(x, born ? 'I was born when ' + name[0].toLowerCase() + name.slice(1) : name, W - 2 * IN);
  let y = 1604;
  x.font = `600 36px ${sans}, sans-serif`;
  x.fillText('@lim.karhong', IN, y);
  x.textAlign = 'right'; x.fillText(born ? 'Which season is yours?' : 'Japan in 72 small seasons', W - IN, y); x.textAlign = 'left';
  y -= 104;
  x.font = `500 38px ${sans}, sans-serif`;
  x.fillText(born ? dates.split(',')[0] + ' in Japan' : dates, IN, y);
  if (!born) { y -= 64; x.font = `500 46px ${sans}, sans-serif`; x.fillText(line, IN, y); y -= 14; }
  y -= 84;
  x.font = `500 96px ${serif}, serif`;
  for (const l of say.reverse()) { x.fillText(l, IN, y); y -= 110; }
  return canvas;
}
export async function seasonCard(page, born) {
  const c = await drawSeason(document.createElement('canvas'), page, born);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
}
