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
