// The season books (/book/winter/ ...): a short set of photos for each season, one to a page, in the order the
// season unfolds. The season's cover photo is left out: visitors have just come from it. Only photos that
// need the season (landmarks.ts). Ids are from public/gallery/photos.json.
import type { Season } from './moments';

export const BOOKS: Record<Season, string[]> = {
  spring: ['pmxuhjbewvw5vh', 'pmxuhk08ikhg6x', 'pmxuhkmyg7ob3w', 'pmxuhkv7iesqmh', 'pmxuhi2aqz27yz', 'pmxuhicdk192bp',
    'pmxuhja39lzdst', 'pmxuhjhcnyoick', 'pmxuhkrva77dpz', 'pmxuhlfer9dq6u', 'pmxuhm04w44q6q', 'pmxuhhzokncd86'],
  summer: ['pmxuhighjhehl4', 'pmxuhipca902lu', 'pmxuhmcur3ysky', 'pmxuhkqivoo5a5'],
  autumn: ['pmxuhk5zzow94z', 'pmxuhlwc6u6o5p', 'pmxuhjtls3qnvk', 'pmxuhkzt9rxr66', 'pmxuhhyven6qvi', 'pmxuhid4if8p5u',
    'coverkiyomizu', 'coveryusaitei', 'coverukimido', 'pmxuhllpb033wv', 'pmxuhlrgq9djfd', 'pmxuhjdy2p3j5x'],
  winter: ['pmxuhma8i8xglk', 'pmxuhkow7z52qq', 'pmxuhjsbx4kohg', 'pmxuhkmblx57qp', 'pmxuhkecyt6zmi', 'pmxuhlb228sdfn',
    'pmxuhma50bnp0m', 'pmxuhjoafvk23c', 'pmxuhjui42fmoe', 'pmxuhhwpa2vxiy', 'pmxuhkxz3t7vuv', 'pmxuhl5ehp4vs0'],
};
