// The photo books. The season books (/book/winter/ ...): a short set of photos for each season, one to a page, in the order the
// season unfolds. The season's cover photo is left out: visitors have just come from it. Ids are from public/gallery/photos.json.
import type { Season } from './moments';

export const BOOKS: Record<Season, string[]> = {
  spring: ['pmxuhjbewvw5vh', 'pmxuhk08ikhg6x', 'pmxuhkmyg7ob3w', 'pmxuhkv7iesqmh', 'pmxuhi2aqz27yz', 'pmxuhicdk192bp',
    'pmxuhirqb2gjvh', 'pmxuhja39lzdst', 'pmxuhjhcnyoick', 'pmxuhk8ueytg03', 'pmxuhm04w44q6q', 'pmxuhighjhehl4'],
  summer: ['pmxuhipca902lu', 'pmxuhl8yig8a7w', 'pmxuhlew48w4w7', 'pmxuhlqlseeqsk',
    'pmxuhi76uikw5g', 'pmxuhmcur3ysky'],
  autumn: ['pmxuhk5zzow94z', 'pmxuhm37l157qx', 'pmxuhlwc6u6o5p', 'pmxuhlzx7xr5bl', 'coveryuragawa', 'pmxuhjtls3qnvk',
    'pmxuhkzt9rxr66', 'pmxuhhyven6qvi', 'pmxuhid4if8p5u', 'coverkiyomizu', 'coveryusaitei', 'coverukimido', 'pmxuhikev2qxf3'],
  winter: ['pmxuhjbah515da', 'pmxuhju22px9zo', 'pmxuhkow7z52qq', 'pmxuhjsbx4kohg', 'pmxuhkmblx57qp', 'pmxuhlb228sdfn',
    'pmxuhma50bnp0m', 'pmxuhjg55uvy6v', 'pmxuhjoafvk23c', 'pmxuhhwpa2vxiy', 'pmxuhkxz3t7vuv', 'pmxuhl5ehp4vs0'],
};

// The book of people (/book/people/): one small person in a big, quiet place, whatever the season.
export const PEOPLE = {
  name: 'Someone in a big place', char: '人', cover: 'pmxuhlznlazc0k',
  line: 'Rivers, forests and snow, each with one or two small people in it.',
  ids: ['pmxuhkmblx57qp', 'p260103n8119', 'pmxuhjoafvk23c', 'pmxuhjzpuntdqb', 'p260217n5751', 'pmxuhkv7iesqmh', 'pmxuhicdk192bp',
    'pmxuhja39lzdst', 'pmxuhixmnivnxa', 'pmxuhlaz7y77l3', 'pmxuhikabyroqc', 'pmxuhim930xx9w', 'pmxuhlnam7z4iw', 'pmxuhlznlazc0k'],
};

// Photos that open a season on a place's page whatever else is there (openerOf in photos.ts):
// Ainokura under snow, or December would open on a maple.
export const OPENERS = ['pmxuhkp1i4baxz'];
