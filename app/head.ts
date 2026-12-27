// What the page's <head> carries besides the metadata: the structured data about the photographer
// and the AVIF check that the slideshow waits on.
export const LD = {
  '@context': 'https://schema.org', '@type': 'Person', name: 'Lim Kar Hong',
  url: 'https://karhonglim.github.io/scenery-of-japan/',
  sameAs: ['https://www.instagram.com/lim.karhong/'],
  knowsAbout: ['Landscape photography', 'Travel photography', 'Japan'],
};

// AVIF photos are a little under half the size of the JPEGs; browsers that cannot show them get the JPEGs
export const AVIF = "window.avifOk=new Promise(r=>{const i=new Image();i.onload=()=>r(i.width===2);i.onerror=()=>r(false);i.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAJQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAALW1kYXQSAAoIGAA2iAhoNCAyFxlHh4Yhh5555oAAAJBAyRjbu51tkhGY'});";

// A tap on a button before its script has started (two or three seconds on a slow phone) is remembered, shown (data-wait, site.css) and made
// again once the script says that these buttons work: window.taps('#menuopen'). It is forgotten after eight seconds, at the next tap, or when
// the visitor has scrolled on. Only the buttons in the list, which are on the page from the start.
export const TAPS = `(()=>{const list='#menuopen,#pfind,[data-ph],.bk-more,.wh-months button,.wh-moods button',ready=[];let tap=null,time=0;
const drop=()=>{clearTimeout(time);if(tap)delete tap.b.dataset.wait;tap=null};
document.addEventListener('click',e=>{drop();const b=e.target.closest?.(list);if(!b||ready.some(s=>b.matches(s)))return;tap={b,y:scrollY};b.dataset.wait='';time=setTimeout(drop,8e3)},true);
window.taps=s=>{ready.push(s);const t=tap;if(!t?.b.matches(s))return;drop();if(t.b.isConnected&&Math.abs(scrollY-t.y)<innerHeight/2)t.b.click()}})()`;
