// The Prints page (/prints/) and the Work with me page (/work/): which photos, and what is offered.
// People ask for a print in the Instagram chat (owner's choice, December 2026), to see whether anyone wants one before
// sizes, prices and a print shop are chosen.

// Photo ids from public/gallery/photos.json, in the order they hang: each line is a row on wide screens.
// On phones a wide photo, and the ones in BIG, take the whole width; the rest hang in pairs, so keep their number even.
// The words on the page say twelve.
export const WALL: string[][] = [
  ['coveryuragawa', 'pmxuhj0dacpkb3', 'pmxuhj0680mpdy', 'pmxuhkxz3t7vuv'],
  ['pmxuhid4if8p5u', 'pmxuhkzt9rxr66', 'pmxuhln6yb20t4', 'pmxuhlzx7xr5bl'],
  ['pmxuhju22px9zo', 'pmxuhhyven6qvi', 'coverukimido', 'pmxuhixmnivnxa'],
];
export const BIG = ['coveryuragawa', 'pmxuhixmnivnxa'];

// Where visitors write. The chat is Kar Hong's own Instagram; email only if they want one on the site (null: no line for it).
export const CHAT = 'https://ig.me/m/lim.karhong';
export const EMAIL: string | null = null;

// Work with me: the cover, and the photos beside each offer.
export const WORK = {
  hero: 'pmxuhma50bnp0m',
  place: ['pmxuhlew48w4w7'],
  licence: ['pmxuhjsbx4kohg', 'pmxuhjg55uvy6v', 'coverkiyomizu'],
};
