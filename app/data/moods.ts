// "Where should I go?" (/where/): the mood of each photo and the months its scene looks like that, set by eye.
// The picker (app/components/sub/Where.tsx) suggests three of these for a month and a mood.
// Each line: moods, months ('4', '12-2', or '1-12' for a scene that is much the same all year), then the ids of
// photos of that one scene from public/gallery/photos.json. The first one that is still on the site is used, so
// hiding or removing a photo never leaves a gap. Within a month the most seasonal lines come first, then this order.
// A photo with a date and a place that isn't listed can still come up for its own month when no mood is chosen.
export const MOOD_NAMES = {
  quiet: 'Quiet', colour: 'Colourful', night: 'After dark',
  water: 'By the water', old: 'Old Japan', views: 'Big views',
} as const;
export type Mood = keyof typeof MOOD_NAMES;

export const SCENES: [moods: string, months: string, ids: string][] = [
  ['colour water quiet', '3-4', 'pmxuhkv7iesqmh pmxuhljgvr4jyl pmxuhlwf74xfg9'], // Shingashi River
  ['colour', '3-4', 'pmxuhkmyg7ob3w'],                                 // Level crossing
  ['colour views', '4', 'pmxuhln6yb20t4 pmxuhll7azp84z'],              // Sakitama Kofun Park
  ['colour old', '3', 'pmxuhk08ikhg6x pmxuhk6vd62pwd pmxuhjn2pnb4l8'], // Senso-ji
  ['colour', '3', 'pmxuhiq2wq9t5f pmxuhj76oz35zd pmxuhjbewvw5vh'],     // Tokyo Skytree
  ['colour old', '4', 'coverjufukuji'],                                // Jufuku-ji
  ['colour', '4', 'pmxuhl5ix3wjm4'],                                   // Kawagoe
  ['colour', '4', 'pmxuhi2aqz27yz'],                                   // Sakura Furusato Square
  ['colour views', '4', 'pmxuhicdk192bp pmxuhidqxwrs51 pmxuhigtyrzel7'], // Asahi tulips and Tateyama
  ['colour views', '4-5', 'pmxuhja39lzdst'],                           // Hitachi Seaside Park
  ['colour night', '4-5', 'pmxuhjhcnyoick pmxuhjgjkcz53l p260425n3921 pmxuhjl31i499c'], // Ashikaga Flower Park
  ['colour quiet', '4-5', 'pmxuhkrva77dpz pmxuhkr715opkx'],            // Kawachi Wisteria Garden
  ['colour views', '5', 'pmxuhm04w44q6q'],                             // Oishi Park and Mount Fuji
  ['night views water', '5', 'pmxuhhzokncd86 pmxuhmdm2l3wmu'],         // Oishi Park and Mount Fuji
  ['colour', '5', 'pmxuhlfer9dq6u pmxuhljkl3jdmk'],                    // Toden Arakawa Line
  ['colour quiet', '6', 'pmxuhipca902lu pmxuhimx2im0bc'],              // Meigetsu-in
  ['colour quiet old', '6', 'pmxuhiyep39x31'],                         // Tsurugaoka Hachiman-gu
  ['colour', '6', 'pmxuhighjhehl4 pmxuhik39fb2vf'],                    // Tokyo Skytree
  ['night water colour', '8', 'pmxuhmcur3ysky'],                              // Lake Suwa
  ['night', '9', 'pmxuhkqivoo5a5'],                                    // Katakai fireworks
  ['colour quiet', '9', 'pmxuhk5zzow94z'],                             // Kinchakuda
  ['colour views', '10', 'pmxuhls14d0ukl pmxuhlwc6u6o5p'],             // Hitachi Seaside Park
  ['quiet views', '6-10', 'pmxuhlaz7y77l3 pmxuhl3vbvaqe9 pmxuhlgbnzot60'], // Mount Omuro
  ['colour views water', '10-11', 'pmxuhjtls3qnvk'],                   // Kegon Falls
  ['old quiet colour', '10-11', 'covernarai'],                         // Narai-juku
  ['colour views old', '11', 'pmxuhkzt9rxr66 pmxuhkz8x0vp3x'],         // Arakurayama Sengen Park and Mount Fuji
  ['colour water', '11', 'pmxuhhyven6qvi pmxuhmb3boistr pmxuhi1nvn86h5'], // Shiraito Falls, Otodome Falls
  ['water views quiet', '11', 'pmxuhid4if8p5u'],                       // Lake Tanuki and Mount Fuji
  ['water views quiet', '11', 'p251124n0675'],                         // Lake Tanuki, fishing
  ['water views', '11-2', 'p251123n9756'],                             // Mt. Fuji World Heritage Centre
  ['quiet water views', '12-2', 'p251207n3696 p251207n4450'],          // Lake Yamanaka, swans
  ['water views', '12-2', 'p251207n4505'],                             // Lake Yamanaka, ice
  ['old views', '11-2', 'p251116n6546'],                               // Chureito Pagoda, roofs
  ['water views quiet', '11-2', 'p241229n3806'],                       // Lake Kawaguchi, purple dusk
  ['colour', '11', 'pmxuhllpb033wv'],                               // Jingu Gaien ginkgo avenue
  ['colour', '11-12', 'pmxuhkd13t2zj8'],                               // Akihabara
  ['colour old quiet', '11', 'coveryusaitei p261128n2855'],         // Yusai-tei
  ['colour old night', '11', 'coverkiyomizu'],                      // Kiyomizu-dera
  ['colour water old quiet', '11', 'coverukimido'],                 // Ukimido pavilion
  ['colour views water', '11', 'p261121n0473 p261121n0027'],           // Lake Kawaguchi and Mount Fuji, maples
  ['views water', '11-2', 'p261123n1335'],                             // Lake Ashi, torii
  ['colour views water', '11', 'p261123n1434'],                        // Lake Ashi, ship
  ['colour water', '11', 'p261128n1931'],                              // Togetsukyo Bridge
  ['colour old night water', '11', 'p261128n3536'],                    // Daigo-ji
  ['colour old night water', '11', 'p261129n4841'],                    // To-ji
  ['colour water views', '10-11', 'p261031n4667'],                     // Lake Chuzenji
  ['colour old views', '10-11', 'p261103n6593'],                       // Shirakawa-go, from above
  ['colour old quiet', '10-11', 'p261103n6812'],                       // Shirakawa-go, three roofs
  ['colour quiet', '10-11', 'p261107n7098 p261107n7031'],              // Togakushi
  ['colour views quiet', '4', 'p260412n1346'],                         // Funakawa, trees and mountains
  ['colour water views', '4', 'p260412n1365'],                         // Funakawa, river
  ['colour', '6', 'p260613n2534'],                                     // Enoden and hydrangeas
  ['colour quiet old', '6', 'p260614n3192'],                           // Hase-dera
  ['colour quiet', '6-7', 'p260621n4148'],                             // Amabiki Kannon
  ['colour night', '7', 'p260725n5700'],                               // Tokyo Skytree, fireworks
  ['views', '12-4', 'p260412n1686'],                                   // Toyama city and Tateyama
  ['old quiet', '1-2', 'p260103n1000115010 p260103n8119'],             // Higashi Chaya
  ['quiet old', '1-2', 'p260111n9153'],                                // Zao Onsen
  ['quiet', '1-2', 'p260112n9203'],                                    // Inari-koji
  ['old', '12-2', 'p260216n5243'],                                     // Otaru
  ['quiet old', '12-2', 'p260217n5751'],                               // Hokkaido Shrine
  ['quiet', '12-2', 'p260217n6601'],                                   // Biei
  ['colour old', '1-12', 'p260719n0459'],                              // Katsuo-ji
  ['old', '1-12', 'p260721n3828'],                                     // Namba Yasaka Shrine
  ['old views', '1-12', 'p260427n4268'],                               // Kurume Daikannon
  ['views', '1-12', 'p260721n4152 p260721n4267'],                      // PL Peace Tower
  ['views', '1-12', 'p260110n8981 pmxuhlvzcdapez'],                    // Sendai Daikannon
  ['colour old', '11-12', 'pmxuhlrgq9djfd'],                           // Ofuna Kannon
  ['views', '10-12', 'pmxuhjdy2p3j5x'],                                // Mount Fuji
  ['quiet old', '12-2', 'pmxuhkp1i4baxz pmxuhkow7z52qq'],              // Ainokura
  ['old night', '12-2', 'pmxuhma50bnp0m'],                             // Ginzan Onsen
  ['quiet old', '12-2', 'pmxuhjoafvk23c pmxuhjs1kfz8jp'],              // Nikko
  ['quiet', '12-2', 'pmxuhkmblx57qp'],                                 // Togakushi
  ['quiet water old', '12-2', 'pmxuhlerimpo8r pmxuhlbm6asqlf'],        // Kenroku-en
  ['old quiet', '12-2', 'pmxuhlar174hyu pmxuhlb228sdfn'],              // Kanazawa Castle Park
  ['quiet', '12-2', 'pmxuhjsbx4kohg pmxuhjtw85yr4t pmxuhjypxcdgh2'],   // Jigokudani snow monkeys
  ['old water', '12-2', 'pmxuhkecyt6zmi'],                             // Matsumoto Castle
  ['water views', '12-2', 'pmxuhkxz3t7vuv'],                           // Shirahige Falls
  ['water views', '12-2', 'pmxuhjui42fmoe pmxuhjvz643svc'],            // Kegon Falls
  ['quiet old', '12-2', 'pmxuhhwpa2vxiy'],                             // Hill of the Buddha
  ['night', '12-2', 'pmxuhkinhh9hye pmxuhkiuzur6qq'],                  // Sapporo
  ['colour', '1-2', 'pmxuhj0dacpkb3 pmxuhizyk5mk1g'],                  // Atami cherry blossom
  ['colour views', '2', 'pmxuhl5ehp4vs0'],                             // Nishihirabatake Park and Mount Fuji
  ['views old', '11-2', 'pmxuhj4z68dv0d pmxuhj95iyqqw9'],              // Chureito Pagoda and Mount Fuji
  ['views', '12-2', 'pmxuhjg55uvy6v'],                                 // Enoden and Mount Fuji
  ['water views', '12-2', 'pmxuhjhrk7oujq'],                           // Shichirigahama and Mount Fuji
  ['water views quiet', '11-2', 'pmxuhikev2qxf3 pmxuhikabyroqc'],      // Enoshima and Mount Fuji
  ['water old views', '11-2', 'pmxuhj0680mpdy pmxuhm2eqk9ljw'],        // Morito Shrine and Mount Fuji
  ['water views', '11-2', 'pmxuhlf7ie6vtq'],                           // Enoshima and Mount Fuji
  ['night', '11-12', 'pmxuhma8i8xglk'],                                // Roppongi Keyakizaka
  ['night water', '12', 'pmxuhhx73jrkyr'],                             // Fireworks over Odaiba
  ['night water views', '10-2', 'pmxuhjw51c30fj pmxuhjhfrsyrg7 pmxuhju22px9zo pmxuhjw241auro'], // Lake Kawaguchi and Mount Fuji
  ['water views', '12-4', 'pmxuhiucl03qc9 pmxuhirqb2gjvh'],            // Amaharashi coast and Tateyama
  ['water views quiet', '12-4', 'pmxuhixmnivnxa pmxuhizn1plsmg'],      // Amaharashi coast
  ['old quiet colour', '5-10', 'pmxuhl8yig8a7w'],                             // Kifune Shrine
  ['water quiet', '4-10', 'pmxuhkmnrc7prg'],                           // Takachiho Gorge
  ['quiet old', '1-12', 'pmxuhkdcxx4jmx pmxuhk8ueytg03'],              // Kamishikimi Kumanoimasu Shrine
  ['water old', '1-12', 'pmxuhm37l157qx pmxuhm70dpe21o pmxuhm3dpmsel5'], // Itsukushima Shrine
  ['water quiet', '1-12', 'pmxuhi76uikw5g'],                           // Meoto Iwa
  ['views water quiet', '1-12', 'pmxuhkikzyxy6h pmxuhkgvpv13nf pmxuhkf09mponl'], // Amakusa
  ['water quiet', '1-12', 'pmxuhm07538av1 pmxuhlzx7xr5bl'],            // Oarai Isosaki Shrine
  ['old', '1-12', 'pmxuhlew48w4w7'],                                   // Yasaka Pagoda
  ['water old', '1-12', 'pmxuhlnam7z4iw'],                             // Kintaikyo Bridge
  ['water', '1-12', 'coveryuragawa'],                                  // Yuragawa railway bridge
  ['water night', '1-12', 'pmxuhlqlseeqsk pmxuhlpav02n74 pmxuhlp4pb6zoy'], // Akashi Kaikyo Bridge
  ['water', '1-12', 'pmxuhl5pfjid0j'],                                 // Oita
  ['old', '1-12', 'pmxuhjkoubqixn pmxuhjkupffbbq'],                    // Senso-ji
  ['old quiet water', '1-12', 'p261102n5432'],                         // Ine
  ['old', '1-12', 'p260922n8895'],                                     // Hiroshima Castle
  ['old', '1-12', 'pmxuhl2tdpc03a'],                                   // Himeji Castle
  ['old', '1-12', 'pmxuhkbq9rixwr'],                                   // Kiyosu Castle
  ['quiet old', '1-12', 'pmxuhi38y1ofxe'],                             // Kanmangafuchi Jizo
  ['quiet', '1-12', 'pmxuhltmznc4m6 p260922n8984'],                    // Hiroshima Peace Memorial Park
  ['night', '1-12', 'pmxuhjbah515da'],                                 // Tokyo Tower
  ['night', '1-12', 'pmxuhi4ujaigya'],                                 // Kabukicho
  ['night colour', '1-12', 'p250119n1352'],                            // Shinjuku, train
  ['views water', '1-12', 'p261227n4949'],                             // Ochanomizu
  ['night views', '1-12', 'pmxuhlsrl6t0hk'],                           // Skytree from the Arakawa River
  ['night old', '1-12', 'pmxuhigmtwvr91'],                             // Tokyo Station
  ['night water', '1-12', 'pmxuhjzyvfaba9 pmxuhklrsx1r95'],            // Rainbow Bridge
  ['night views', '1-12', 'pmxuhjmdvhv0wj pmxuhiw85h0kdy'],            // Tokyo Tower from Ebisu
];
