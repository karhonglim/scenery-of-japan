// The places that get their own page (/places/<slug>/). A photo belongs to a place when one of the
// place's words starts a word of the photo's place name, the same rule as the atlas's place search
// (so "Fuji" finds "Mount Fuji" and "Fujiyoshida"). A place needs at least 3 photos for a page.
// hero: optionally, the id of the photo for the page's cover (otherwise the most colourful wide photo)
// card: optionally, the title on the place's card (Explore Japan and the Places page): the prefecture,
// except Mount Fuji (in two prefectures) and Kyushu (a region of several)
// kanji: the card's title in Japanese. A new one also needs its characters added to app/fonts/shippori-mincho-b1.woff2
export type Area = { slug: string; name: string; q: string[]; lead: string; hero?: string; card?: string; kanji: string };

export const AREAS: Area[] = [
  { slug: 'tokyo', name: 'Tokyo', kanji: '東京', hero: 'pmxuhk08ikhg6x', q: ['Tokyo'],
    lead: 'Skytree in cherry blossom, Senso-ji, Tokyo Tower and the bay at blue hour: the city through the year.' },
  { slug: 'fuji', name: 'Mount Fuji', kanji: '富士山', hero: 'pmxuhj4z68dv0d', q: ['Fuji'],
    lead: 'Fuji from the Five Lakes, Chureito Pagoda, Shiraito Falls and the Shonan coast, in every season it shows itself.' },
  { slug: 'kamakura', name: 'Kamakura and the Shonan coast', card: 'Kanagawa', kanji: '神奈川', hero: 'pmxuhimx2im0bc', q: ['Kamakura', 'Enoshima', 'Hayama'],
    lead: 'Hydrangeas at Meigetsu-in, the Enoden by the sea, and Fuji across the water from Enoshima and Hayama.' },
  { slug: 'nikko', name: 'Nikko', card: 'Tochigi', kanji: '栃木', q: ['Nikko'],
    lead: 'Kegon Falls in autumn colour and in snow, and the red-capped Jizo statues of Kanmangafuchi.' },
  { slug: 'saitama', name: 'Kawagoe and Saitama', card: 'Saitama', kanji: '埼玉', q: ['Kawagoe', 'Saitama'],
    lead: 'Cherry blossom along the Shingashi River, the burial mounds of Sakitama and the red fields of Kinchakuda.' },
  { slug: 'toyama', name: 'Toyama', kanji: '富山', q: ['Toyama'],
    lead: 'Tulips and cherry blossom under the snowy Tateyama range, and the Amaharashi coast across Toyama Bay.' },
  { slug: 'kyushu', name: 'Kyushu', kanji: '九州', q: ['Kumamoto', 'Miyazaki', 'Kitakyushu'],
    lead: 'Kumamoto’s lantern-lined shrine steps, the Amakusa coast, Takachiho Gorge and the wisteria tunnel at Kawachi Fujien.' },
  { slug: 'nagano', name: 'Nagano', kanji: '長野', q: ['Nagano'],
    lead: 'The snow monkeys of Jigokudani, Matsumoto Castle and Togakushi in deep winter.' },
  { slug: 'ibaraki', name: 'Ibaraki', kanji: '茨城', q: ['Ibaraki'],
    lead: 'Blue nemophila in spring and red kochia in autumn at Hitachi Seaside Park, and the torii on the rocks at Oarai.' },
  { slug: 'kyoto', name: 'Kyoto', kanji: '京都', hero: 'coverkiyomizu', q: ['Kyoto'],
    lead: 'Kiyomizu-dera and Yusai-tei in autumn colour, Yasaka Pagoda, Kifune Shrine and the long red railway bridge over the Yura River.' },
  { slug: 'hiroshima', name: 'Hiroshima and Miyajima', card: 'Hiroshima', kanji: '広島', q: ['Miyajima', 'Hiroshima', 'Iwakuni'],
    lead: 'The floating torii of Itsukushima Shrine, the Peace Memorial Park and Kintaikyo Bridge.' },
  { slug: 'kanazawa', name: 'Kanazawa', card: 'Ishikawa', kanji: '石川', q: ['Kanazawa'],
    lead: 'Kenroku-en and Kanazawa Castle Park under January snow.' },
  { slug: 'hokkaido', name: 'Hokkaido', kanji: '北海道', q: ['Hokkaido', 'Sapporo'],
    lead: 'Sapporo, the Hill of the Buddha and the blue water of Shirahige Falls in deep winter.' },
  { slug: 'kobe', name: 'Kobe', card: 'Hyogo', kanji: '兵庫', q: ['Kobe'],
    lead: 'The Akashi Kaikyo Bridge, one of the longest suspension bridges in the world, from sunset into the night.' },
];
