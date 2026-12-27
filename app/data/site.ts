import { CURRENT, YEAR } from './forecast';

// Switches for whole parts of the site.
// Phone wallpapers: the section, its links and the "Ask for wallpaper" button on full-screen photos.
// Off since 22 December 2026. Change to true to bring everything back; the files are still in public/wallpapers/.
export const WALLPAPERS: boolean = false;

// The dates of the year ahead (/forecast/), for as long as they are ahead
const AHEAD: [string, string][] = CURRENT ? [[`Dates for ${YEAR}`, 'forecast/']] : [];

// What the home page leaves out, at the foot of the page: name and address.
export const MORE: [string, string][] = [
  ['The trip', 'album/#chapters'],
  ['Japan by month', 'album/#months'],
  ['Colour and mood', 'album/#mood'],
  ...(WALLPAPERS ? [['Phone wallpapers', 'album/#wallpapers'] as [string, string]] : []),
  ['All places', 'places/'],
  ...AHEAD,
  ['Plan a trip by date', 'plan/'],
  ['About me', 'album/#about'],
];

// The menu in the bar, on every page (app/components/Nav.tsx), in groups. Places, Map and Seasons are in the bar itself.
export const MENU: [string, [string, string][]][] = [
  ['Plan a visit', [['Where should I go?', 'where/'], ...AHEAD, ['Plan a trip by date', 'plan/']]],
  ['More photos', [['Someone in a big place', 'book/people/'], ['The trip', 'album/#chapters'], ['Japan by month', 'album/#months'], ['Colour and mood', 'album/#mood'],
    ...(WALLPAPERS ? [['Phone wallpapers', 'album/#wallpapers'] as [string, string]] : [])]],
  ['Lim Kar Hong', [['The cover', ''], ['About me', 'album/#about']]],
];
