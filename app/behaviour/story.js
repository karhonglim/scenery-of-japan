// The Story button: of the cover and the full-screen photos on the home page and /album/ (extras.js), and of the
// full-screen photos on the other pages (viewer.js). toast: shows a line of text to the visitor.
import { B } from './root';
/* ---------- Instagram Story image (1080 x 1920) ----------
   The photo on a blurred copy of itself, its name and date, and @lim.karhong.
   Phones get the share sheet (Instagram Stories is one of the choices); elsewhere it downloads.
   Instagram covers the top and bottom ~250 px with its own buttons, so text stays clear of them. */
const SW = 1080, SH = 1920;
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function cover(x, img, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  x.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
}
function lines(x, text, max, most) {
  const words = text.split(/\s+/), out = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (x.measureText(t).width <= max || !line) line = t; else { out.push(line); line = w; }
  }
  if (line) out.push(line);
  if (out.length > most) { out.length = most; out[most - 1] = out[most - 1].replace(/\s*\S*$/, '') + '…'; }
  return out;
}
function rounded(x, X, Y, w, h, r) {
  x.beginPath();
  if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h);
}
// the page's fonts come from next/font, which gives them generated family names: read them from the page
const fam = (v, alt) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || alt;
async function storyCard({ src, title, sub, stamp }) {
  const M = fam('--mplus', '"M PLUS 2"'), D = fam('--dotgothic', '"DotGothic16"');
  await Promise.all([`800 64px ${M}`, `500 34px ${M}`, `40px ${D}`]
    .map(f => document.fonts?.load(f).catch(() => {})));
  const img = await loadImg(src);
  const c = document.createElement('canvas'); c.width = SW; c.height = SH;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  // background: the same photo, blurred (drawn tiny and stretched where canvas blur isn't available)
  if ('filter' in x) { x.filter = 'blur(48px)'; x.save(); x.translate(SW / 2, SH / 2); x.scale(1.2, 1.2); x.translate(-SW / 2, -SH / 2); cover(x, img, SW, SH); x.restore(); x.filter = 'none'; }
  else { const t = document.createElement('canvas'); t.width = 27; t.height = 48; cover(t.getContext('2d'), img, 27, 48); x.drawImage(t, 0, 0, SW, SH); }
  x.fillStyle = 'rgba(8,10,12,.42)'; x.fillRect(0, 0, SW, SH);
  // the photo, as large as fits
  const r = img.naturalWidth / img.naturalHeight, maxW = 920, maxH = 1040;
  const pw = Math.round(r >= maxW / maxH ? maxW : maxH * r), ph = Math.round(pw / r);
  x.font = `800 64px ${M}, sans-serif`;
  const tl = title ? lines(x, title, 920, 2) : [];
  const block = ph + (tl.length ? 64 + tl.length * 76 : 0) + (sub ? 52 : 0);
  const top = Math.max(250, Math.round(250 + (1300 - block) / 2)), left = Math.round((SW - pw) / 2);
  x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 60; x.shadowOffsetY = 18;
  rounded(x, left, top, pw, ph, 28); x.fillStyle = '#111'; x.fill(); x.restore();
  x.save(); rounded(x, left, top, pw, ph, 28); x.clip(); x.drawImage(img, left, top, pw, ph); x.restore();
  if (stamp) {                              // the orange date stamp, as on the site
    x.font = `40px ${D}, monospace`; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 8; x.fillStyle = '#ff8a2e';
    x.fillText(stamp, left + pw - 28, top + ph - 28); x.shadowBlur = 0;
  }
  // name, date, handle
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff';
  let y = top + ph + 64 + 58;
  x.font = `800 64px ${M}, sans-serif`;
  for (const l of tl) { x.fillText(l, SW / 2, y); y += 76; }
  if (sub) {                                // just under the name (or the photo, if there is no name)
    x.font = `500 34px ${M}, sans-serif`; x.fillStyle = 'rgba(255,255,255,.8)';
    x.fillText(sub, SW / 2, tl.length ? y - 76 + 60 : top + ph + 64 + 34);
  }
  x.fillStyle = '#fff'; x.font = `800 46px ${M}, sans-serif`; x.fillText('@lim.karhong', SW / 2, 1606);
  x.fillStyle = 'rgba(255,255,255,.75)'; x.font = `500 30px ${M}, sans-serif`; x.fillText('Japan, season by season', SW / 2, 1652);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.9));
}
/* ---------- inside another app ----------
   Instagram's own browser on Android has no share sheet and drops a picture made on the page without a word, so
   Story can't finish there. It offers to open the same photo in the visitor's browser, where it can. */
const ua = navigator.userAgent, android = /Android/.test(ua);
const inApp = /Instagram|FBAN|FBAV|FB_IAB|; wv\)/.test(ua);
const canShare = file => { try { return !!navigator.canShare?.({ files: [file] }); } catch (e) { return false; } };
let sheet = null;
function outside(name) {
  const url = new URL(`${B}/p/${name}/`, location.href);   // forwards to this photo
  if (!sheet) {
    sheet = document.createElement('dialog');
    sheet.className = 'ask'; sheet.id = 'story-out'; sheet.setAttribute('aria-labelledby', 'story-out-t');
    sheet.innerHTML = `<button type="button" class="ask-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg></button>
<div tabindex="-1"><h2 id="story-out-t">Make your Story in your browser</h2><p class="so-why">${/Instagram/.test(ua) ? 'Instagram’s' : 'This app’s'} built-in browser can’t share or save the picture. Open this photo in your own browser and tap Story there.</p>
<div class="ask-do"><div>${android ? '<a class="pg-follow">Open in my browser</a>' : '<button type="button" class="pg-follow">Copy the link</button>'}</div></div>
<p class="ask-c" role="status"></p></div>`;
    document.body.appendChild(sheet);
    sheet.querySelector('.ask-x').addEventListener('click', () => sheet.close());
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
    sheet.addEventListener('keydown', e => e.stopPropagation());   // not for the photo underneath
  }
  const go = sheet.querySelector('.pg-follow'), note = sheet.querySelector('.ask-c');
  note.textContent = 'If nothing opens, tap the three dots at the top of the screen and choose “Open in external browser”.';
  if (android) {
    // an Android address that asks for the phone's own browser
    go.href = `intent://${url.host}${url.pathname}#Intent;scheme=${url.protocol.slice(0, -1)};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`;
    go.onclick = () => window.track?.('story-open-browser');
  } else {
    note.textContent = 'Or tap the three dots at the top of the screen and choose to open it in your browser.';
    go.onclick = async () => {
      try { await navigator.clipboard.writeText(url.href); note.textContent = 'Link copied. Paste it in your browser.'; }
      catch (e) { note.textContent = 'The link couldn’t be copied. Tap the three dots at the top of the screen and choose to open it in your browser.'; }
    };
  }
  sheet.showModal(); sheet.querySelector('div').focus({ preventScroll: true });
}
const probe = () => new File([''], 'story.jpg', { type: 'image/jpeg' });

const stories = new Map();
let storyBusy = false;
export async function storyShare(opts, toast) {
  if (storyBusy) return;
  const key = opts.key || opts.name;   // draw: makes the picture itself (season-card.js) instead of storyCard
  if (inApp && !canShare(probe())) { window.track?.('story-in-app'); outside(opts.name); return; }
  let file = stories.get(key);
  if (!file) {
    storyBusy = true; opts.button?.classList.add('busy');
    try {
      const blob = await (opts.draw || storyCard)(opts);
      file = new File([blob], 'lim-karhong-' + key + '-story.jpg', { type: 'image/jpeg' });
      stories.set(key, file);
    } catch (err) { toast('That didn’t work. Try again in a moment.'); return; }
    finally { storyBusy = false; opts.button?.classList.remove('busy'); }
  }
  window.track?.('story-' + opts.from);
  if (canShare(file)) {
    const tapped = navigator.userActivation?.isActive !== false;   // a tap counts for a few seconds only
    try { await navigator.share({ files: [file] }); return; }
    catch (err) {
      if (err.name === 'AbortError' || err.name === 'InvalidStateError') return;   // closed by the visitor, or already open
      if (err.name === 'NotAllowedError' && !tapped) { toast('Your Story image is ready. Tap Story again to share it.'); return; }
      if (inApp) { outside(opts.name); return; }   // otherwise the phone refused it: save the picture instead
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast('Story image saved. Post it to your Story and tag @lim.karhong.');
}
