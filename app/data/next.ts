// What the cover's last page looks forward to: the next big moment of Japan's year (app/components/Slideshow.tsx shows it,
// app/behaviour/year.js picks the one that comes next and counts the days). In the order of the year.
// at: the month and day it usually starts, Tokyo dates (forecast.json for the blossom). photo: an upright atlas photo that is nowhere else on the home page,
// whose foot can fade out, as the words go there. pos: which part of it narrow screens keep (CSS object-position).
// text, shade: the ink and the paper of its season (book.css).
export type Next = { name: string; season: 'spring' | 'summer' | 'autumn' | 'winter'; at: [number, number]; photo: string; pos?: string; text: string; shade: string; href: string };

export const NEXT: Next[] = [
  { name: 'Sakura', season: 'spring', at: [3, 19], photo: 'p260412n1365', pos: '50% 20%', text: '#1f3340', shade: '#fbedf0', href: 'seasons/spring/#sakura' },
  { name: 'Summer fireworks', season: 'summer', at: [7, 26], photo: 'pmxuhkqivoo5a5', pos: '42% 20%', text: '#ece6ff', shade: '#2a2148', href: 'seasons/summer/#fireworks' },
  { name: 'Autumn leaves', season: 'autumn', at: [11, 15], photo: 'p261121n0027', text: '#2a1810', shade: '#f8e8cd', href: 'seasons/autumn/#leaves' },
  { name: 'Snow', season: 'winter', at: [12, 10], photo: 'pmxuhjzpuntdqb', text: '#262b3a', shade: '#e9edf4', href: 'seasons/winter/#snow' },
];
