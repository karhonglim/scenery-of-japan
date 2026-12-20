// What the page's <head> carries besides the metadata: the structured data about the photographer,
// the AVIF check that the slideshow waits on, and the description that site search tools read.
export const LD = {
  '@context': 'https://schema.org', '@type': 'Person', name: 'Lim Kar Hong',
  url: 'https://karhonglim.github.io/scenery-of-japan/',
  sameAs: ['https://www.instagram.com/lim.karhong/'],
  knowsAbout: ['Landscape photography', 'Travel photography', 'Japan'],
};

// AVIF photos are a little under half the size of the JPEGs; browsers that cannot show them get the JPEGs
export const AVIF = "window.avifOk=new Promise(r=>{const i=new Image();i.onload=()=>r(i.width===2);i.onerror=()=>r(false);i.src='data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAJQAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAgAAAAIAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAALW1kYXQSAAoIGAA2iAhoNCAyFxlHh4Yhh5555oAAAJBAyRjbu51tkhGY'});";

// Read by site search tools (the claude:search meta tag)
export const SEARCH = "A personal photo atlas of Japan: drop in your photos and each one is pinned on a map of Japan from its GPS data, with a timeline slider that replays the trip day by day and draws the route. A second view sorts the photos by colour and mood, such as sakura pink, neon night or blue hour, on a colour wheel. Photos are read in the browser and never uploaded. Like a travel map, photo journal or colour-sorted gallery. Photos without GPS can be placed by typing a place name, searching the web or asking Claude to recognise the photo. Favourites can be published as a public read-only gallery.";
