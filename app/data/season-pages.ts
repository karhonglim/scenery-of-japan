// The photos of the season pages (/seasons/winter/ ...), chosen by hand: a chapter for each thing that is in season
// (the keys are those of moments.ts), and only photos that can be taken in that season. The others are on the place
// pages, the map and /album/. The first photo opens the chapter. A photo has a row of its own on phones; two in
// brackets stand side by side there. Laptops work out their own rows (components/sub/Tiles.tsx).
// Leave out the season's cover photo, which is already at the top, and photos that look like another one here.
import type { Season } from './moments';

export type Row = string | [string, string];

export const CHAPTERS: Record<Season, Record<string, Row[]>> = {
  spring: {
    sakura: ['pmxuhkv7iesqmh', ['pmxuhlwf74xfg9', 'pmxuhl5ix3wjm4'], 'pmxuhk08ikhg6x', ['pmxuhjbewvw5vh', 'coverjufukuji'],
      'pmxuhkmyg7ob3w', ['pmxuhl8my4zw66', 'pmxuhjfgrkxvf6'], 'pmxuhjde31ivs3', 'p260412n1365'],
    tulips: ['pmxuhicdk192bp', 'pmxuhi2aqz27yz'],
    nemophila: ['pmxuhja39lzdst', 'pmxuhhzokncd86', 'pmxuhm04w44q6q'],
    wisteria: ['pmxuhjhcnyoick', ['pmxuhkrva77dpz', 'p260425n3921']],
    roses: ['pmxuhlfer9dq6u'],
  },
  summer: {
    hydrangea: ['pmxuhipca902lu', ['p260614n3192', 'p260621n4148'], 'p260613n2534', 'pmxuhighjhehl4'],
    fireworks: ['pmxuhmcur3ysky', 'p260725n5700', 'pmxuhkqivoo5a5'],
  },
  autumn: {
    lilies: ['pmxuhk5zzow94z'],
    kochia: ['pmxuhlwc6u6o5p', 'pmxuhls14d0ukl'],
    leaves: ['pmxuhjtls3qnvk', ['p261031n4667', 'p261103n6812'], 'p261103n6593', 'pmxuhi1nvn86h5', 'pmxuhhyven6qvi', 'pmxuhid4if8p5u', 'p251124n0675',
      'pmxuhkzt9rxr66', 'pmxuhkz8x0vp3x', ['p261121n0027', 'p261121n0473'], 'pmxuhllpb033wv', ['p261123n1434', 'p261128n1931'],
      'p261128n2855', 'coveryusaitei', ['p261128n3536', 'p261129n4841'], 'coverkiyomizu', 'coverukimido'],
  },
  winter: {
    snow: ['pmxuhjoafvk23c', ['pmxuhjzpuntdqb', 'pmxuhjs1kfz8jp'], 'pmxuhjypxcdgh2', ['pmxuhjsbx4kohg', 'pmxuhjtw85yr4t'], 'pmxuhkmblx57qp',
      'pmxuhkecyt6zmi', 'pmxuhkp1i4baxz', 'p260103n8119', ['pmxuhlar174hyu', 'pmxuhlb228sdfn'], 'pmxuhkxz3t7vuv',
      ['p260217n5751', 'p260217n6601'], 'pmxuhhwpa2vxiy'],
    fuji: ['pmxuhjg55uvy6v', 'pmxuhju22px9zo', ['pmxuhjhfrsyrg7', 'pmxuhm2eqk9ljw'], 'pmxuhj4z68dv0d', ['p251207n3696', 'p251207n4505']],
    nights: ['pmxuhjbah515da', ['pmxuhma8i8xglk', 'pmxuhhx73jrkyr']],
    'early-sakura': ['pmxuhl5ehp4vs0', 'pmxuhiq2wq9t5f', ['pmxuhj0dacpkb3', 'pmxuhio4pvy456']],
  },
};

// Upright photos strong enough for a row of their own on phones, on the place pages. The ones with a row of their own
// above have it there too; the rest stand in pairs.
export const LARGE = ['pmxuhlsrl6t0hk', 'pmxuhikev2qxf3', 'pmxuhikabyroqc', 'pmxuhim930xx9w', 'pmxuhj0680mpdy', 'pmxuhlzx7xr5bl', 'pmxuhirqb2gjvh',
  'pmxuhixmnivnxa', 'pmxuhk8ueytg03', 'pmxuhkikzyxy6h', 'pmxuhkmnrc7prg', 'pmxuhltmznc4m6', 'coveryuragawa', 'p261102n5432', 'pmxuhk8zafu7or',
  'pmxuhjez0e8zaf', 'pmxuhjkoubqixn', 'pmxuhkbq9rixwr', 'pmxuhl3vbvaqe9',
  'p251123n9756', 'p261227n4949'];

const chosen = Object.values(CHAPTERS).flatMap(c => Object.values(c).flat());
/** The photos with a row of their own on phones, wherever they are shown. */
export const ALONE = new Set([...LARGE, ...chosen.filter(r => typeof r === 'string')]);
/** The photos a long part of a place page shows before "Show more". */
export const STRONG = new Set([...LARGE, ...chosen.flat()]);
