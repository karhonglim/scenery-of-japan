// Switches for whole parts of the site.
// Phone wallpapers: the section, its links and the "Ask for wallpaper" button on full-screen photos.
// Off since 22 December 2026. Change to true to bring everything back; the files are still in public/wallpapers/.
export const WALLPAPERS: boolean = false;

// What the home page leaves out, in the menu and at the foot of the page: name and address.
export const MORE: [string, string][] = [
  ['The trip', 'album/#chapters'],
  ['Japan by month', 'album/#months'],
  ['Colour and mood', 'album/#mood'],
  ...(WALLPAPERS ? [['Phone wallpapers', 'album/#wallpapers'] as [string, string]] : []),
  ['All places', 'places/'],
  ['Plan a trip by date', 'plan/'],
  ['About me', 'album/#about'],
  ['Prints', 'prints/'],
  ['Work with me', 'work/'],
];
