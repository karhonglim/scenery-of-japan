// The prefectures that get their own card and page (/places/<slug>/). A photo belongs to the prefecture at the
// end of its place name (prefecture.js), never to one that only shares a word with it. A page needs at least
// 3 photos. The slugs of the first pages stay as they were (fuji, kamakura, nikko, kanazawa, kobe), so old links work.
// prefs: the prefectures it covers (Kyushu is a region of seven). q: searches that offer the page
// hero: the id of the photo at the top of the page and on its card, an upright one (otherwise the most colourful photo)
// title: optionally, the name for search results, with the places people search for (the page itself shows `name`)
// kanji: the name in Japanese. A new one also needs its characters added to app/fonts/shippori-mincho-b1.woff2
// charLeft: on phones the kanji stands on the left of the photo, clear of what it shows
export type Area = { slug: string; name: string; title?: string; kanji: string; prefs: string[]; q: string[]; lead: string; hero?: string; charLeft?: boolean };

export const AREAS: Area[] = [
  { slug: 'tokyo', name: 'Tokyo', kanji: '東京', hero: 'pmxuhjbah515da', prefs: ['Tokyo'], q: ['Tokyo'],
    lead: 'Skytree in cherry blossom, Senso-ji, Tokyo Tower and the bay at blue hour: the city through the year.' },
  { slug: 'fuji', name: 'Yamanashi', title: 'Mount Fuji and Yamanashi', kanji: '山梨', hero: 'pmxuhkzt9rxr66', prefs: ['Yamanashi'], q: ['Yamanashi', 'Fuji', 'Mount Fuji'],
    lead: 'Mount Fuji from Chureito Pagoda, across Lake Kawaguchi and over fields of flowers, by day and under the stars.' },
  { slug: 'kamakura', name: 'Kanagawa', title: 'Kamakura and Kanagawa', kanji: '神奈川', hero: 'pmxuhipca902lu', prefs: ['Kanagawa'], q: ['Kanagawa', 'Kamakura', 'Enoshima', 'Hayama'],
    lead: 'Hydrangeas at Meigetsu-in, the Enoden by the sea, and Fuji across the water from Enoshima and Hayama.' },
  { slug: 'shizuoka', name: 'Shizuoka', kanji: '静岡', hero: 'pmxuhhyven6qvi', prefs: ['Shizuoka'], q: ['Shizuoka', 'Fujinomiya', 'Atami'],
    lead: 'Shiraito Falls and Lake Tanuki on the western side of Mount Fuji, the grassy crater of Mount Omuro, and the early cherry blossom of Atami.' },
  { slug: 'nikko', name: 'Tochigi', title: 'Nikko and Tochigi', kanji: '栃木', hero: 'pmxuhjtls3qnvk', prefs: ['Tochigi'], q: ['Tochigi', 'Nikko'],
    lead: 'Kegon Falls in autumn colour and in snow, the red-capped Jizo statues of Nikko, and Ashikaga’s wisteria at night.' },
  { slug: 'saitama', name: 'Saitama', title: 'Kawagoe and Saitama', kanji: '埼玉', hero: 'pmxuhk5zzow94z', prefs: ['Saitama'], q: ['Saitama', 'Kawagoe'],
    lead: 'Cherry blossom along the Shingashi River, the burial mounds of Sakitama and the red fields of Kinchakuda.' },
  { slug: 'toyama', name: 'Toyama', kanji: '富山', hero: 'pmxuhicdk192bp', charLeft: true, prefs: ['Toyama'], q: ['Toyama'],
    lead: 'Tulips and cherry blossom under the snowy Tateyama range, and the Amaharashi coast across Toyama Bay.' },
  { slug: 'kyushu', name: 'Kyushu', kanji: '九州', hero: 'pmxuhl5pfjid0j', prefs: ['Fukuoka', 'Saga', 'Nagasaki', 'Kumamoto', 'Oita', 'Miyazaki', 'Kagoshima'], q: ['Kyushu', 'Kumamoto', 'Miyazaki', 'Kitakyushu'],
    lead: 'The torii on the rocks at Nada Beach, Kumamoto’s lantern-lined shrine steps, Takachiho Gorge and the tunnel at Kawachi Wisteria Garden.' },
  { slug: 'nagano', name: 'Nagano', kanji: '長野', hero: 'pmxuhmcur3ysky', charLeft: true, prefs: ['Nagano'], q: ['Nagano'],
    lead: 'Fireworks over Lake Suwa in August, and the snow monkeys of Jigokudani, Matsumoto Castle and Togakushi in deep winter.' },
  { slug: 'ibaraki', name: 'Ibaraki', kanji: '茨城', hero: 'pmxuhlwc6u6o5p', prefs: ['Ibaraki'], q: ['Ibaraki'],
    lead: 'Blue nemophila in spring and red kochia in autumn at Hitachi Seaside Park, and the torii on the rocks at Oarai.' },
  { slug: 'kyoto', name: 'Kyoto', kanji: '京都', hero: 'coverkiyomizu', charLeft: true, prefs: ['Kyoto'], q: ['Kyoto'],
    lead: 'Kiyomizu-dera and Yusai-tei in autumn colour, Yasaka Pagoda, Kifune Shrine and the long red railway bridge over the Yura River.' },
  { slug: 'osaka', name: 'Osaka', kanji: '大阪', hero: 'p260719n0459', prefs: ['Osaka'], q: ['Osaka'],
    lead: 'The red daruma of Katsuo-ji, the giant lion head of Namba Yasaka Shrine, and the PL Peace Tower above the streets of Tondabayashi.' },
  { slug: 'hiroshima', name: 'Hiroshima', title: 'Miyajima and Hiroshima', kanji: '広島', hero: 'pmxuhm37l157qx', prefs: ['Hiroshima'], q: ['Hiroshima', 'Miyajima'],
    lead: 'The floating torii of Itsukushima Shrine and the Peace Memorial Park.' },
  { slug: 'kanazawa', name: 'Ishikawa', title: 'Kanazawa and Ishikawa', kanji: '石川', hero: 'pmxuhlb228sdfn', prefs: ['Ishikawa'], q: ['Ishikawa', 'Kanazawa'],
    lead: 'Kenroku-en and Kanazawa Castle Park under January snow.' },
  { slug: 'hokkaido', name: 'Hokkaido', kanji: '北海道', hero: 'pmxuhhwpa2vxiy', prefs: ['Hokkaido'], q: ['Hokkaido', 'Sapporo'],
    lead: 'Sapporo, the Hill of the Buddha and the blue water of Shirahige Falls in deep winter.' },
  { slug: 'kobe', name: 'Hyogo', title: 'Kobe, Himeji and Hyogo', kanji: '兵庫', hero: 'pmxuhlp4pb6zoy', prefs: ['Hyogo'], q: ['Hyogo', 'Kobe', 'Himeji'],
    lead: 'The Akashi Kaikyo Bridge, one of the longest suspension bridges in the world, and Himeji Castle.' },
];
