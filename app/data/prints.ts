// The Prints page (/prints/) and the Work with me page (/work/): which photos, and what is offered.
// People ask for a print in the Instagram chat (owner's choice, December 2026).

// Photo ids from public/gallery/photos.json, in the order they hang: each line is a row on wide screens.
// On phones a wide photo, and the ones in BIG, take the whole width; the rest hang in pairs, so keep their number even.
// The words on the page say twelve.
export const WALL: string[][] = [
  ['coveryuragawa', 'pmxuhj0dacpkb3', 'pmxuhj0680mpdy', 'pmxuhkxz3t7vuv'],
  ['pmxuhid4if8p5u', 'pmxuhkzt9rxr66', 'pmxuhln6yb20t4', 'pmxuhlzx7xr5bl'],
  ['pmxuhju22px9zo', 'pmxuhhyven6qvi', 'coverukimido', 'pmxuhixmnivnxa'],
];
export const BIG = ['coveryuragawa', 'pmxuhixmnivnxa'];

// Sizes, with the price in yen including postage in Japan. A buyer writes in the chat, pays through a BASE link, and a lab
// (PHOTOPRI) prints and posts it. Suggested in December 2026: check with the owner before these go live.
export const SIZES: { name: string; cm: string; yen: number }[] = [
  { name: 'A3', cm: '30 × 42 cm', yen: 9800 },
  { name: 'A2', cm: '42 × 59 cm', yen: 13800 },
];

// Where visitors write. The chat is Kar Hong's own Instagram; email only if they want one on the site (null: no line for it).
export const CHAT = 'https://ig.me/m/lim.karhong';
export const EMAIL: string | null = null;

// Work with me: the cover, and the photos beside each offer.
export const WORK = {
  hero: 'pmxuhma50bnp0m',
  place: ['pmxuhlew48w4w7'],
  licence: ['pmxuhjsbx4kohg', 'pmxuhjg55uvy6v', 'coverkiyomizu'],
};
