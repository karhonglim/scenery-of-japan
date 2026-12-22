// What belongs to a season and what doesn't. The season pages, the season books and the map's season buttons show only
// photos that need their season: blossom, flowers, autumn leaves, snow, fireworks, winter lights (owner's choice, December 2026).
// Every other photo is listed here, by kind, and shown on /landmarks/ and under "All Year" on the map.
// A photo that isn't listed belongs to the season it was taken in, so after adding photos, add here the ones that
// could have been taken at another time of year. Ids are from public/gallery/photos.json. Read in the browser too
// (app/behaviour/map.js), so keep this file small.
import type { Season } from './moments';

export type Group = { key: string; name: string; line?: string; ids: string[] };
export const LANDMARKS: Group[] = [
  { key: 'fuji', name: 'Mount Fuji', line: 'Clearest from mid November to February, when the air is cold and dry.',
    ids: ['pmxuhj4z68dv0d', 'pmxuhj95iyqqw9', 'pmxuhju22px9zo', 'pmxuhjhfrsyrg7', 'pmxuhj0680mpdy', 'pmxuhikev2qxf3', 'pmxuhikabyroqc',
      'pmxuhjg55uvy6v', 'pmxuhjhrk7oujq', 'pmxuhm2eqk9ljw', 'pmxuhlf7ie6vtq'] },
  { key: 'shrines', name: 'Shrines and temples',
    ids: ['pmxuhl8yig8a7w', 'pmxuhm70dpe21o', 'pmxuhm37l157qx', 'pmxuhi76uikw5g', 'pmxuhl5pfjid0j', 'pmxuhm07538av1', 'pmxuhlzx7xr5bl',
      'pmxuhkdcxx4jmx', 'pmxuhk8ueytg03', 'pmxuhkikzyxy6h', 'pmxuhkf09mponl', 'pmxuhlew48w4w7', 'pmxuhjkoubqixn', 'pmxuhjkupffbbq', 'pmxuhi38y1ofxe', 'pmxuhlvzcdapez'] },
  { key: 'towers', name: 'Castles, towers and bridges',
    ids: ['pmxuhl2tdpc03a', 'pmxuhkbq9rixwr', 'pmxuhjbah515da', 'pmxuhjmdvhv0wj', 'pmxuhiw85h0kdy', 'pmxuhlsrl6t0hk', 'pmxuhlf0lbxeyy', 'pmxuhigmtwvr91',
      'pmxuhjzyvfaba9', 'pmxuhklrsx1r95', 'pmxuhlqlseeqsk', 'pmxuhlp4pb6zoy', 'pmxuhlnam7z4iw', 'pmxuhltmznc4m6'] },
  { key: 'coast', name: 'Coast, hills and gorges',
    ids: ['pmxuhirqb2gjvh', 'pmxuhixmnivnxa', 'pmxuhizn1plsmg', 'pmxuhkmnrc7prg', 'pmxuhl3vbvaqe9', 'pmxuhlaz7y77l3', 'pmxuhlgbnzot60', 'pmxuhim930xx9w', 'pmxuhlznlazc0k'] },
  { key: 'streets', name: 'Streets and railways',
    ids: ['coveryuragawa', 'pmxuhk8zafu7or', 'pmxuhks3a80lmv', 'pmxuhjez0e8zaf', 'pmxuhi4ujaigya', 'pmxuhkamp6ynug'] },
];

// Taken just outside the months of the season they show.
const OTHER: Record<string, Season> = {
  pmxuhighjhehl4: 'summer',   // hydrangeas, late May
  pmxuhkqivoo5a5: 'summer',   // fireworks, September
  pmxuhkd13t2zj8: 'autumn',   // yellow ginkgo, December
  pmxuhlrgq9djfd: 'autumn',   // red maple, December
  pmxuhjdy2p3j5x: 'autumn',   // pampas grass, December
};

const ANY = new Set(LANDMARKS.flatMap(g => g.ids));
/** The season a photo needs, or null when it could be taken at another time of year. taken: the season it was taken in. */
export const seasonNeeded = (id: string, taken: Season): Season | null => ANY.has(id) ? null : OTHER[id] || taken;
