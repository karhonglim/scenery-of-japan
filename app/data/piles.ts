// The pages where whole photos land on each other like prints and one thing in them never moves: the summit of Mount Fuji (/fuji/) and
// someone in a big place (/book/people/). The pages share app/components/Pile.tsx.
// Each line: the photo's id, where that one thing is in it (as parts of the photo's width and height), and the paper the photo lies on:
// one of its own colours, made pale (deep at night). `python3 tools/pile.py ID X Y` prints a new line. The rest is worked out from the photo.
import { everyPhoto, MONTHS, MONTHS_LONG, type Photo } from './photos';

type Line = [id: string, x: number, y: number, paper: string];

// 24 photos of Mount Fuji, one of each view (lookalikes are left out), in the order of the time of day: the day starts at 04:00, so a photo from the small hours ends it. x and y: the middle of the crater.
const FUJI: Line[] = [
  ['pmxuhm04w44q6q', 0.52, 0.132, '#dceaf1'],   // 05:22, Oishi Park
  ['pmxuhikev2qxf3', 0.46, 0.17, '#f2dddb'],   // 06:31, Enoshima
  ['p251116n6546', 0.43, 0.23, '#e8eaf7'],   // 07:26, Chureito Pagoda
  ['pmxuhkz8x0vp3x', 0.499, 0.479, '#f2e9e4'],   // 08:19, Arakurayama Sengen Shrine
  ['pmxuhkzt9rxr66', 0.52, 0.372, '#e3eeee'],   // 08:23, Arakurayama Sengen Park
  ['pmxuhlf7ie6vtq', 0.499, 0.345, '#daf0f5'],   // 08:55, Enoshima
  ['pmxuhi1nvn86h5', 0.778, 0.108, '#e1eef0'],   // 09:04, Otodome Falls
  ['p261123n1335', 0.57, 0.07, '#d8f0f5'],   // 10:30, Lake Ashi, Hakone
  ['p251124n0675', 0.545, 0.12, '#ddeff4'],   // 11:10, Lake Tanuki
  ['p261121n0027', 0.473, 0.477, '#fee5dd'],   // 11:14, Lake Kawaguchi
  ['p251207n3696', 0.443, 0.31, '#e5edef'],   // 11:20, Lake Yamanaka
  ['p261123n1434', 0.601, 0.131, '#e7ecef'],   // 11:24, Lake Ashi, Hakone
  ['pmxuhj4z68dv0d', 0.379, 0.346, '#e2eef0'],   // 12:20, Chureito Pagoda
  ['pmxuhl5ehp4vs0', 0.455, 0.17, '#e2edf5'],   // 12:25, Nishihirabatake Park
  ['pmxuhjdy2p3j5x', 0.5, 0.263, '#e3edef'],   // 15:31, Fuji Five Lakes
  ['p261121n0473', 0.482, 0.622, '#ffe4e1'],   // 15:43, Lake Kawaguchi
  ['pmxuhj0680mpdy', 0.496, 0.072, '#e8d5c6'],   // 16:21, Morito Shrine, Hayama
  ['p251123n9756', 0.4725, 0.338, '#dedddf'],   // 16:37, Mt. Fuji World Heritage Centre
  ['pmxuhjg55uvy6v', 0.176, 0.52, '#e5d5c3'],   // 16:40, Enoden, Kamakura
  ['pmxuhjhrk7oujq', 0.503, 0.47, '#d5d2d0'],   // 17:01, Shichirigahama
  ['p241229n3806', 0.483, 0.44, '#d6ced6'],   // 17:07, Lake Kawaguchi
  ['pmxuhju22px9zo', 0.482, 0.279, '#3f2f41'],   // 17:17, Lake Kawaguchi
  ['pmxuhjhfrsyrg7', 0.478, 0.591, '#11181c'],   // 18:02, Lake Kawaguchi
  ['pmxuhhzokncd86', 0.556, 0.696, '#081319'],   // 03:12, Oishi Park
];

// Two years of photos in the order of one, from April to April: one or two small people in each photo. x and y: the middle of the person.
const PEOPLE: Line[] = [
  ['pmxuhja39lzdst', 0.485, 0.28, '#ddebee'],   // Hitachi Seaside Park, 19 April
  ['p260721n4152', 0.487, 0.87, '#e7e8e4'],   // Tondabayashi, 21 July
  ['pmxuhlaz7y77l3', 0.697, 0.36, '#e5ebd6'],   // Mount Omuro, 12 October
  ['p261107n7098', 0.465, 0.83, '#ebe7e0'],   // Togakushi, 7 November
  ['p251124n0675', 0.637, 0.755, '#eaebed'],   // Lake Tanuki, 24 November
  ['pmxuhikabyroqc', 0.54, 0.625, '#efe5e4'],   // Enoshima, 30 November
  ['pmxuhim930xx9w', 0.44, 0.61, '#fae3d4'],   // Enoshima, 30 November
  ['p260103n8119', 0.305, 0.69, '#e7e8e8'],   // Kanazawa, 3 January
  ['pmxuhkmblx57qp', 0.495, 0.825, '#e9e7e7'],   // Togakushi, 3 January
  ['pmxuhlznlazc0k', 0.345, 0.47, '#ddebed'],   // Hayama, 13 January
  ['pmxuhjoafvk23c', 0.455, 0.54, '#ebe6ea'],   // Nikko, 8 February
  ['pmxuhjzpuntdqb', 0.52, 0.56, '#e6e8ea'],   // Nikko, 8 February
  ['p260217n5751', 0.51, 0.735, '#e6e8e9'],   // Sapporo, 17 February
  ['pmxuhkv7iesqmh', 0.5, 0.63, '#efe5e4'],   // Kawagoe, 29 March
  ['pmxuhicdk192bp', 0.505, 0.52, '#f1e7d3'],   // Asahi, 12 April
  ['pmxuhixmnivnxa', 0.815, 0.775, '#e7e8e9'],   // Amaharashi, 12 April
];

const rad = (d: number) => d * Math.PI / 180;
/** How far the photo was taken from a point, in km, and in which direction from it (0 north, a quarter turn east). */
function from(point: [number, number], p: Photo) {
  const [a, b] = point.map(rad), c = rad(p.lat!), d = rad(p.lon!);
  const h = Math.sin((c - a) / 2) ** 2 + Math.cos(a) * Math.cos(c) * Math.sin((d - b) / 2) ** 2;
  return { km: Math.round(2 * 6371 * Math.asin(Math.sqrt(h))), to: Math.atan2(Math.sin(d - b) * Math.cos(c), Math.cos(a) * Math.sin(c) - Math.sin(a) * Math.cos(c) * Math.cos(d - b)) };
}
const pale = (c: string) => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 120; };

/** A photo of a pile. big: the time or the month, set large; place and line: beside it; to: the side it comes in from. */
export type View = { p: Photo; x: number; y: number; paper: string; night: boolean; big: string; place: string; line: string; to: number };

function pile(lines: Line[], words: (p: Photo) => Pick<View, 'big' | 'place' | 'line' | 'to'>): View[] {
  return lines.map(([id, x, y, paper]) => {
    const p = everyPhoto().find(q => q.id === id);
    if (!p?.time || p.lat == null) throw new Error(`app/data/piles.ts: ${id} needs a photo with a date and a place`);
    return { p, x, y, paper, night: !pale(paper), ...words(p) };
  });
}

const SUMMIT: [number, number] = [35.36063, 138.72744], TOKYO: [number, number] = [35.681, 139.767];
const hour = (v: View) => (v.big < '04:00' ? 'next day ' : '') + v.big;   // letters sort after digits
let a: View[], b: View[];
export const fuji = () => a ??= pile(FUJI, p => {
  const { km, to } = from(SUMMIT, p);
  return {
    big: new Date(p.time! + 9 * 3600e3).toISOString().slice(11, 16), to,
    // "Oishi Park and Mount Fuji, Fujikawaguchiko": the mountain goes without saying here
    place: p.label.replace(/ and Mount Fuji|^Mount Fuji, /, '').split(', ')[0], line: `${MONTHS_LONG[p.month - 1]}, ${km} km away`,
  };
}).sort((v, w) => hour(v) < hour(w) ? -1 : 1);
export const people = () => b ??= pile(PEOPLE, p => ({ big: MONTHS[p.month - 1], place: p.label.split(', ')[0], line: p.cap || '', to: from(TOKYO, p).to }));
