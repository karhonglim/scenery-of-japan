// The prefecture a photo was taken in, read from the end of its place name: either the prefecture itself
// ("Kegon Falls, Nikko, Tochigi") or a town listed under one in prefectures.json ("Meigetsu-in, Kamakura").
// Whole parts between commas are compared, so "Kawachi Fujien" can't count as Fuji. null: not known.
// The cards and place pages (photos.ts), the search (atlas.js) and tools/check_places.py all use the same list.
import PREFECTURES from './prefectures.json';

const FIND = new Map(Object.entries(PREFECTURES).flatMap(([k, v]) => [[k, k], ...(v.towns || []).map(t => [t, k])]));
const KYUSHU = ['Fukuoka', 'Saga', 'Nagasaki', 'Kumamoto', 'Oita', 'Miyazaki', 'Kagoshima'];

/** @param {string} label @returns {string | null} */
export const prefectureOf = label => label.split(',').map(s => FIND.get(s.trim())).filter(Boolean).at(-1) ?? null;
/** The prefecture as extra search words, with the region for Kyushu. @param {string} label @returns {string} */
export const prefectureWords = label => { const p = prefectureOf(label); return p ? p + (KYUSHU.includes(p) ? ' Kyushu' : '') : ''; };
