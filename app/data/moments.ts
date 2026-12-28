// The big moments of Japan's year, used by the trip planner and the season pages.
// Dates are typical windows (month-day, inclusive); the real dates move a week or two from year to year
// and further north or higher up they come later. Each moment lists atlas photo ids (from
// gallery/photos.json) of it, checked by eye, and optionally cover photos, past or present (season/file in public/photos).
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type Moment = {
  key: string; name: string; season: Season;
  from: string; to: string;          // 'MM-DD'
  when: string;                      // how to say the window to a visitor
  line: string;                      // one sentence on what it is and where
  ids: string[]; slides?: string[];
};

export const MOMENTS: Moment[] = [
  { key: 'early-sakura', name: 'Early cherry blossom', season: 'winter', from: '01-10', to: '03-10', when: 'mid January to early March',
    line: 'The cherries of Atami bloom in January and those of Matsuda in February, weeks before the main season, often with Fuji still white behind them.',
    ids: ['pmxuhizyk5mk1g', 'pmxuhj0dacpkb3', 'pmxuhl5ehp4vs0', 'pmxuhio4pvy456', 'pmxuhiq2wq9t5f', 'pmxuhm1886sikl'] },
  { key: 'sakura', name: 'Cherry blossom', season: 'spring', from: '03-20', to: '04-15', when: 'late March to mid April',
    line: 'Tokyo usually blooms in the last week of March; Kawagoe and Saitama follow within days.',
    ids: ['pmxuhk08ikhg6x', 'pmxuhj76oz35zd', 'pmxuhjbewvw5vh', 'pmxuhjn2pnb4l8', 'pmxuhkv7iesqmh', 'pmxuhlwf74xfg9', 'pmxuhljgvr4jyl', 'pmxuhl5ix3wjm4', 'pmxuhll7azp84z', 'pmxuhln6yb20t4', 'pmxuhkmyg7ob3w', 'coverjufukuji', 'p260412n1346', 'p260412n1365', 'pmxuhl8my4zw66', 'pmxuhjfgrkxvf6'],
    slides: ['spring/1-skytree-sakura', 'spring/2-yellow-train-sakura'] },
  { key: 'tulips', name: 'Tulips', season: 'spring', from: '04-02', to: '04-15', when: 'the first half of April',
    line: 'Rows of tulips beside cherry blossom, under the snowy Tateyama range in Toyama. The windmill field in Sakura, Chiba, is closed until about March 2029.',
    ids: ['pmxuhidqxwrs51', 'pmxuhicdk192bp', 'pmxuhigtyrzel7', 'pmxuhi2aqz27yz'], slides: ['spring/3-tulips-windmill'] },
  { key: 'nemophila', name: 'Blue nemophila', season: 'spring', from: '04-15', to: '05-20', when: 'mid April to mid May',
    line: 'Hills of sky-blue flowers at Hitachi Seaside Park, and fields of them under Fuji at Lake Kawaguchi.',
    ids: ['pmxuhja39lzdst', 'pmxuhmdm2l3wmu', 'pmxuhhzokncd86'] },
  { key: 'wisteria', name: 'Wisteria', season: 'spring', from: '04-20', to: '05-10', when: 'late April to early May',
    line: 'The great wisteria of Ashikaga Flower Park, lit up at night, and the wisteria tunnel at Kawachi Wisteria Garden.',
    ids: ['pmxuhjl31i499c', 'p260425n3921', 'pmxuhjgjkcz53l', 'pmxuhjhcnyoick', 'pmxuhkr715opkx', 'pmxuhkrva77dpz'] },
  { key: 'roses', name: 'Roses along the tram', season: 'spring', from: '05-05', to: '05-31', when: 'May',
    line: 'Roses line the stops of the Toden Arakawa Line, Tokyo’s last streetcar.',
    ids: ['pmxuhljkl3jdmk', 'pmxuhlfer9dq6u'] },
  { key: 'hydrangea', name: 'Hydrangeas', season: 'summer', from: '05-28', to: '07-05', when: 'June',
    line: 'The rainy season’s flower: Meigetsu-in and the temples of Kamakura, and riversides in Tokyo.',
    ids: ['pmxuhimx2im0bc', 'pmxuhipca902lu', 'pmxuhiyep39x31', 'pmxuhighjhehl4', 'p260613n2534', 'p260614n3192', 'p260621n4148'] },
  { key: 'fireworks', name: 'Summer fireworks', season: 'summer', from: '07-20', to: '09-12', when: 'late July to early September',
    line: 'Summer evenings bring big fireworks shows over rivers, bays and lakes all over Japan.',
    ids: ['pmxuhmcur3ysky', 'p260725n5700', 'pmxuhkqivoo5a5'], slides: ['summer/3-fireworks-lake'] },
  { key: 'lilies', name: 'Red spider lilies', season: 'autumn', from: '09-16', to: '09-30', when: 'the second half of September',
    line: 'They cover the forest floor at Kinchakuda in Saitama. The peak lasts only about a week, and moves with the weather.',
    ids: ['pmxuhk5zzow94z'] },
  { key: 'kochia', name: 'Red kochia', season: 'autumn', from: '10-01', to: '10-25', when: 'October',
    line: 'Round kochia bushes turn the hills of Hitachi Seaside Park red.',
    ids: ['pmxuhls14d0ukl', 'pmxuhlwc6u6o5p'] },
  { key: 'leaves', name: 'Autumn leaves', season: 'autumn', from: '10-20', to: '12-05', when: 'late October to early December',
    line: 'Colour starts in the mountains at Nikko in late October, reaches Fuji in mid November, and Tokyo and Kyoto at the end of the month.',
    ids: ['pmxuhjtls3qnvk', 'pmxuhkzt9rxr66', 'pmxuhkz8x0vp3x', 'pmxuhhyven6qvi', 'pmxuhi1nvn86h5', 'pmxuhmb3boistr', 'pmxuhid4if8p5u', 'pmxuhllpb033wv', 'coverkiyomizu', 'coveryusaitei', 'covernarai', 'coverukimido',
      'p261031n4667', 'p261103n6593', 'p261103n6812', 'p261107n7031', 'p261107n7098', 'p261121n0027', 'p261121n0473', 'p261123n1434', 'p261128n1931', 'p261128n2855', 'p261128n3536', 'p261129n4841'] },
  { key: 'fuji', name: 'Clear views of Fuji', season: 'winter', from: '11-15', to: '02-28', when: 'mid November to February',
    line: 'Cold, dry air gives the clearest views of Fuji: from Lake Kawaguchi, Chureito Pagoda and the Shonan coast.',
    ids: ['pmxuhju22px9zo', 'pmxuhjw241auro', 'pmxuhjw51c30fj', 'pmxuhjhfrsyrg7', 'pmxuhj95iyqqw9', 'pmxuhj4z68dv0d', 'pmxuhjdy2p3j5x', 'pmxuhm2eqk9ljw', 'pmxuhlf7ie6vtq', 'pmxuhjg55uvy6v', 'pmxuhjhrk7oujq'],
    slides: ['winter/1-enoden-dusk'] },
  { key: 'nights', name: 'Winter nights in Tokyo', season: 'winter', from: '11-20', to: '02-15', when: 'late November to mid February',
    line: 'Crisp, clear nights over Tokyo Tower and the bay. The trees along Keyakizaka are wrapped in lights until 25 December.',
    ids: ['pmxuhjbah515da', 'pmxuhigmtwvr91', 'pmxuhklrsx1r95', 'pmxuhjzyvfaba9', 'pmxuhma8i8xglk', 'pmxuhhx73jrkyr'],
    slides: ['winter/3-tokyo-tower-through-glass', 'winter/2-neon-corner-dusk'] },
  { key: 'snow', name: 'Snow country', season: 'winter', from: '12-20', to: '02-28', when: 'late December to February',
    line: 'Nikko, Ainokura, Ginzan Onsen, Kanazawa and Hokkaido under snow, and the snow monkeys of Jigokudani.',
    ids: ['pmxuhkow7z52qq', 'pmxuhkp1i4baxz', 'pmxuhma50bnp0m', 'pmxuhjtw85yr4t', 'pmxuhjypxcdgh2', 'pmxuhjsbx4kohg', 'pmxuhlar174hyu', 'pmxuhlb228sdfn', 'pmxuhlbm6asqlf', 'pmxuhlerimpo8r', 'pmxuhkinhh9hye', 'pmxuhkiuzur6qq', 'pmxuhkxz3t7vuv', 'pmxuhhwpa2vxiy', 'pmxuhjoafvk23c', 'pmxuhjzpuntdqb', 'pmxuhjs1kfz8jp', 'pmxuhjui42fmoe', 'pmxuhjvz643svc', 'pmxuhkmblx57qp', 'pmxuhkecyt6zmi',
      'p260103n1000115010', 'p260103n8119', 'p260111n9153', 'p260112n9203', 'p260216n5243', 'p260217n5751', 'p260217n6601'],
    slides: ['winter/4-torii-snowfall', 'winter/5-hill-of-the-buddha'] },
];

export const SEASONS: { key: Season; name: string; months: number[]; line: string }[] = [
  { key: 'spring', name: 'Spring', months: [3, 4, 5], line: 'Cherry blossom from late March, then tulips, wisteria and blue nemophila into May.' },
  { key: 'summer', name: 'Summer', months: [6, 7, 8], line: 'Hydrangeas in the June rain, then fireworks on summer nights.' },
  { key: 'autumn', name: 'Autumn', months: [9, 10, 11], line: 'Red spider lilies in September, red kochia in October, then autumn leaves from the mountains down to Tokyo and Kyoto.' },
  { key: 'winter', name: 'Winter', months: [12, 1, 2], line: 'Snow country, the clearest views of Fuji and crisp nights over Tokyo.' },
];

export const seasonOfMonth = (m: number): Season => (SEASONS.find(s => s.months.includes(m)) as { key: Season }).key;

// Is month-day md ('MM-DD') inside a window that may wrap past the new year?
export const inWindow = (md: string, from: string, to: string) => from <= to ? md >= from && md <= to : md >= from || md <= to;
