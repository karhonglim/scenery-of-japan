// The photo atlas (map, trip, colour), moved from the old index.html as it was.
// Started by app/components/Behaviour.tsx once React has taken over the page.
export function start() {
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const K=40,C=Math.cos(36*Math.PI/180),W=777,H=880;
const X=lon=>(lon-122)*K*C,Y=lat=>(46-lat)*K;
const LON=x=>x/(K*C)+122,LAT=y=>46-y/K;

const MOODS=[
 {k:'neon',n:'Neon night',c:'#ff3fa4'},{k:'bluehour',n:'Blue hour',c:'#2f4f9e'},
 {k:'sakura',n:'Sakura pink',c:'#f4a7bb'},{k:'autumn',n:'Autumn red',c:'#c8322a'},
 {k:'golden',n:'Golden hour',c:'#e9a23b'},{k:'forest',n:'Forest & moss',c:'#4f7d3a'},
 {k:'sea',n:'Sea & sky',c:'#2b9bc4'},{k:'snow',n:'Snow & mist',c:'#dfe6ea'},{k:'ink',n:'Stone & ink',c:'#5c5f66'}];
const MOOD=Object.fromEntries(MOODS.map(m=>[m.k,m]));

const PLACES=[["Sapporo",43.06,141.35],["Hakodate",41.77,140.73],["Asahikawa",43.77,142.36],["Otaru",43.19,141.0],["Furano",43.34,142.38],["Kushiro",42.98,144.38],["Aomori",40.82,140.74],["Morioka",39.70,141.15],["Sendai",38.27,140.87],["Akita",39.72,140.10],["Yamagata",38.24,140.36],["Fukushima",37.75,140.47],["Mito",36.37,140.47],["Utsunomiya",36.56,139.88],["Nikko",36.75,139.60],["Maebashi",36.39,139.06],["Saitama",35.86,139.65],["Chiba",35.61,140.12],["Narita",35.78,140.32],["Tokyo",35.68,139.76],["Yokohama",35.44,139.64],["Kamakura",35.32,139.55],["Hakone",35.23,139.11],["Niigata",37.92,139.04],["Toyama",36.70,137.21],["Kanazawa",36.56,136.66],["Fukui",36.06,136.22],["Kofu",35.66,138.57],["Fuji Five Lakes",35.50,138.76],["Nagano",36.65,138.19],["Matsumoto",36.24,137.97],["Takayama",36.15,137.25],["Gifu",35.42,136.76],["Shizuoka",34.98,138.38],["Hamamatsu",34.71,137.73],["Nagoya",35.18,136.91],["Tsu",34.73,136.51],["Ise",34.46,136.72],["Otsu",35.00,135.87],["Kyoto",35.01,135.77],["Osaka",34.69,135.50],["Kobe",34.69,135.20],["Nara",34.68,135.84],["Wakayama",34.23,135.17],["Himeji",34.84,134.69],["Tottori",35.50,134.24],["Matsue",35.47,133.05],["Okayama",34.66,133.93],["Hiroshima",34.39,132.46],["Miyajima",34.30,132.32],["Yamaguchi",34.18,131.47],["Shimonoseki",33.96,130.94],["Tokushima",34.07,134.55],["Takamatsu",34.34,134.05],["Matsuyama",33.84,132.77],["Kochi",33.56,133.53],["Fukuoka",33.59,130.40],["Kitakyushu",33.88,130.88],["Saga",33.25,130.30],["Nagasaki",32.75,129.88],["Kumamoto",32.80,130.71],["Oita",33.24,131.61],["Beppu",33.28,131.49],["Miyazaki",31.91,131.42],["Kagoshima",31.60,130.56],["Naha",26.21,127.68],["Ishigaki",24.34,124.16],["Shibuya Crossing",35.6595,139.7005,1],["Shinjuku",35.6909,139.7003,1],["Asakusa Senso-ji",35.7148,139.7967,1],["Akihabara",35.6984,139.7731,1],["Harajuku",35.6702,139.7027,1],["Meiji Shrine",35.6764,139.6993,1],["Ginza",35.6717,139.7650,1],["Tokyo Tower",35.6586,139.7454,1],["Tokyo Skytree",35.7101,139.8107,1],["Odaiba",35.6267,139.7757,1],["Shinjuku Gyoen",35.6852,139.7101,1],["Ueno Park",35.7156,139.7745,1],["Imperial Palace",35.6852,139.7528,1],["Yanaka",35.7266,139.7671,1],["Shimokitazawa",35.6614,139.6680,1],["Kawagoe",35.9251,139.4858,1],["Yokohama Chinatown",35.4437,139.6460,1],["Minato Mirai",35.4570,139.6320,1],["Kamakura Great Buddha",35.3168,139.5358,1],["Enoshima",35.2994,139.4802,1],["Hakone Lake Ashi",35.2048,139.0251,1],["Lake Kawaguchi",35.5167,138.7517,1],["Chureito Pagoda",35.5011,138.8016,1],["Mount Fuji",35.3606,138.7274,1],["Nikko Toshogu",36.7580,139.5988,1],["Kegon Falls",36.7383,139.5025,1],["Kusatsu Onsen",36.6206,138.5961,1],["Karuizawa",36.3484,138.5970,1],["Jigokudani Snow Monkeys",36.7327,138.4622,1],["Matsumoto Castle",36.2386,137.9689,1],["Kamikochi",36.2490,137.6380,1],["Magome",35.5255,137.5652,1],["Tsumago",35.5770,137.5965,1],["Takayama Old Town",36.1408,137.2593,1],["Shirakawa-go",36.2578,136.9063,1],["Gokayama",36.4258,136.9343,1],["Kenroku-en",36.5621,136.6627,1],["Higashi Chaya",36.5725,136.6666,1],["Tateyama Kurobe",36.5770,137.6180,1],["Tojinbo",36.2380,136.1257,1],["Fushimi Inari",34.9671,135.7727,1],["Kiyomizu-dera",34.9949,135.7850,1],["Kinkaku-ji",35.0394,135.7292,1],["Ginkaku-ji",35.0270,135.7982,1],["Arashiyama Bamboo Grove",35.0170,135.6713,1],["Gion",35.0037,135.7788,1],["Philosopher's Path",35.0213,135.7944,1],["Nishiki Market",35.0050,135.7649,1],["Kyoto Station",34.9858,135.7588,1],["Uji Byodo-in",34.8892,135.8077,1],["Nara Park",34.6851,135.8430,1],["Todai-ji",34.6890,135.8398,1],["Kasuga Taisha",34.6812,135.8484,1],["Dotonbori",34.6687,135.5013,1],["Osaka Castle",34.6873,135.5262,1],["Universal Studios Japan",34.6654,135.4323,1],["Shinsekai",34.6525,135.5063,1],["Umeda Sky Building",34.7053,135.4906,1],["Kobe Harborland",34.6795,135.1860,1],["Arima Onsen",34.7966,135.2475,1],["Himeji Castle",34.8394,134.6939,1],["Koyasan",34.2130,135.5856,1],["Kumano Hongu Taisha",33.8405,135.7734,1],["Nachi Falls",33.6705,135.8906,1],["Shirahama",33.6780,135.3480,1],["Ise Grand Shrine",34.4550,136.7250,1],["Amanohashidate",35.5690,135.1910,1],["Kinosaki Onsen",35.6262,134.8122,1],["Tottori Sand Dunes",35.5408,134.2285,1],["Izumo Taisha",35.4020,132.6855,1],["Kurashiki",34.5955,133.7716,1],["Korakuen",34.6672,133.9354,1],["Naoshima",34.4600,133.9950,1],["Onomichi",34.4090,133.2050,1],["Itsukushima Shrine",34.2960,132.3198,1],["Hiroshima Peace Memorial",34.3955,132.4536,1],["Hagi",34.4081,131.3990,1],["Ritsurin Garden",34.3297,134.0441,1],["Naruto Whirlpools",34.2380,134.6510,1],["Iya Valley",33.8750,133.8350,1],["Dogo Onsen",33.8519,132.7863,1],["Kochi Castle",33.5607,133.5313,1],["Dazaifu",33.5215,130.5349,1],["Nagasaki Glover Garden",32.7340,129.8690,1],["Kumamoto Castle",32.8063,130.7058,1],["Mount Aso",32.8842,131.1040,1],["Takachiho Gorge",32.7030,131.3080,1],["Beppu Hells",33.3160,131.4720,1],["Yufuin",33.2650,131.3560,1],["Sakurajima",31.5850,130.6570,1],["Yakushima",30.3580,130.5280,1],["Shurijo Castle",26.2170,127.7195,1],["Churaumi Aquarium",26.6944,127.8779,1],["Kabira Bay",24.4485,124.1440,1],["Iriomote",24.3400,123.8100,1],["Miyakojima",24.8050,125.2810,1],["Kerama Islands",26.2000,127.3000,1],["Sapporo Odori Park",43.0605,141.3485,1],["Otaru Canal",43.1977,140.9940,1],["Furano Lavender Farm",43.4180,142.4280,1],["Biei Blue Pond",43.4930,142.6140,1],["Asahiyama Zoo",43.7685,142.4800,1],["Hakodate Mount",41.7593,140.7043,1],["Noboribetsu Jigokudani",42.4960,141.1480,1],["Lake Toya",42.6060,140.8540,1],["Niseko",42.8048,140.6874,1],["Shiretoko Five Lakes",44.1220,145.0800,1],["Kushiro Wetland",43.1000,144.3800,1],["Matsushima Bay",38.3680,141.0630,1],["Yamadera",38.3127,140.4372,1],["Ginzan Onsen",38.5700,140.5300,1],["Zao Snow Monsters",38.1500,140.4400,1],["Kakunodate",39.5940,140.5620,1],["Hirosaki Castle",40.6075,140.4637,1],["Oirase Gorge",40.5600,140.4500,1],["Lake Towada",40.4700,140.8800,1],["Ouchi-juku",37.2160,139.8580,1],["Aizu Tsuruga Castle",37.4878,139.9297,1],["Sado Island",38.0500,138.3700,1],["Atami",35.0959,139.0717,1],["Shimoda",34.6795,138.9453,1],["Inuyama Castle",35.3884,136.9393,1],["Nagoya Castle",35.1856,136.8991,1],["Hikone Castle",35.2764,136.2519,1]];
const km=(a,b,c,d)=>{const r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return Math.hypot(x,y)*6371};
function placeName(p){
  if(p.where)return p.where;
  if(p.lat==null)return'Unplaced photo';
  let best=null,bd=1e9,sb=null,sd=1e9;for(const q of PLACES){const d=km(p.lat,p.lon,q[1],q[2]);if(q[3]){if(d<sd){sd=d;sb=q}}else if(d<bd){bd=d;best=q}}
  if(sb&&sd<2)return sb[0];
  return bd<35?best[0]:bd<130?'Near '+best[0]:p.lat.toFixed(3)+'°N, '+p.lon.toFixed(3)+'°E';
}
/* typed places: names from the list above, or coordinates pasted from a map app */
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
function findPlaces(q){
  const m=q.match(/@?(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{2,3}\.\d+)/);
  if(m){const la=+m[1],lo=+m[2];if(Math.abs(la)<=90&&Math.abs(lo)<=180)return[{n:la.toFixed(4)+', '+lo.toFixed(4),la,lo,coord:1}]}
  const k=norm(q);if(k.length<2)return[];
  return PLACES.map(p=>{const n=norm(p[0]),i=n.indexOf(k),w=p[0].split(/[\s-]+/).some(x=>norm(x).startsWith(k));return{p,s:i===0?0:w?1:i>0?2:9}})
    .filter(x=>x.s<9).sort((a,b)=>a.s-b.s||a.p[0].length-b.p[0].length).slice(0,7).map(({p})=>({n:p[0],la:p[1],lo:p[2],sight:!!p[3]}));
}

/* ---------- colour analysis ---------- */
const cv=document.createElement('canvas');cv.width=cv.height=64;
const cx=cv.getContext('2d',{willReadFrequently:true});
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
function analyze(src){
  cx.clearRect(0,0,64,64);cx.drawImage(src,0,0,64,64);
  const d=cx.getImageData(0,0,64,64).data,B=new Map();
  let hx=0,hy=0,cw=0,L=0,spark=0,n=0,chr=0;
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2],mx=Math.max(r,g,b),mn=Math.min(r,g,b),c=(mx-mn)/255,l=(mx+mn)/510;
    n++;L+=l;chr+=c;
    if(c>0.08){let h;if(mx===r)h=((g-b)/(mx-mn))%6;else if(mx===g)h=(b-r)/(mx-mn)+2;else h=(r-g)/(mx-mn)+4;h=h*60*Math.PI/180;hx+=Math.cos(h)*c;hy+=Math.sin(h)*c;cw+=c}
    if(l>0.45&&c>0.45)spark++;
    const k=(r>>5)<<6|(g>>5)<<3|(b>>5),e=B.get(k)||[0,0,0,0];e[0]+=r;e[1]+=g;e[2]+=b;e[3]++;B.set(k,e);
  }
  const bs=[...B.values()].sort((a,b)=>b[3]-a[3]),pal=[];
  for(const e of bs){const c=[e[0]/e[3],e[1]/e[3],e[2]/e[3]];if(pal.every(p=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])>70))pal.push(c);if(pal.length===5)break}
  let h=cw?((Math.atan2(hy,hx)*180/Math.PI)+360)%360:0;
  const a={h,l:L/n,c:chr/n,spark:spark/n,pal:pal.map(c=>hex(...c))};
  const sw=pal.map(c=>{const mx=Math.max(...c),mn=Math.min(...c);return[mx-mn,c]}).slice(0,3).sort((a,b)=>b[0]-a[0])[0];
  a.sw=sw?hex(...sw[1]):'#888';a.mood=classify(a);return a;
}
function classify({h,l,c,spark}){
  if(l<0.3)return spark>0.025?'neon':'bluehour';
  if(c<0.12)return l>0.6?'snow':'ink';
  if((h>=300||h<15)&&l>0.55)return'sakura';
  if(h<28||h>=335)return'autumn';
  if(h<62)return'golden';
  if(h<170)return'forest';
  if(h<265)return l<0.4?'bluehour':'sea';
  return l>0.55?'sakura':'bluehour';
}

/* ---------- sample scenes, painted in canvas ---------- */
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function paint(sc,seed){
  const w=900,h=600,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),R=rng(seed);
  let gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,sc.sky[0]);gr.addColorStop(1,sc.sky[1]);g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(sc.sun){g.fillStyle=sc.sun[3];g.beginPath();g.arc(sc.sun[0],sc.sun[1],sc.sun[2],0,7);g.fill()}
  if(sc.fuji){g.fillStyle=sc.fuji;g.beginPath();g.moveTo(80,470);g.quadraticCurveTo(330,300,410,150);g.lineTo(490,150);g.quadraticCurveTo(570,300,820,470);g.fill();
    g.fillStyle='#f6f7fb';g.beginPath();g.moveTo(410,150);g.lineTo(490,150);g.quadraticCurveTo(520,215,545,245);g.lineTo(515,232);g.lineTo(495,252);g.lineTo(470,228);g.lineTo(445,255);g.lineTo(420,230);g.lineTo(380,248);g.quadraticCurveTo(395,210,410,150);g.fill()}
  for(const [col,base,amp] of sc.hills||[]){g.fillStyle=col;g.beginPath();g.moveTo(0,h);const p=R()*6;for(let x=0;x<=w;x+=10)g.lineTo(x,base-amp*(Math.sin(x/140+p)*.6+Math.sin(x/53+p*2)*.4));g.lineTo(w,h);g.fill()}
  if(sc.sea){gr=g.createLinearGradient(0,sc.sea[0],0,h);gr.addColorStop(0,sc.sea[1]);gr.addColorStop(1,sc.sea[2]);g.fillStyle=gr;g.fillRect(0,sc.sea[0],w,h)}
  if(sc.bamboo){for(let i=0;i<46;i++){const x=R()*w,bw=10+R()*22;g.fillStyle=sc.bamboo[i%sc.bamboo.length];g.fillRect(x,0,bw,h);g.fillStyle='rgba(0,0,0,.25)';for(let y=R()*90;y<h;y+=90+R()*40)g.fillRect(x,y,bw,4)}}
  if(sc.city){for(let x=-10;x<w;){const bw=50+R()*90,bh=150+R()*300;g.fillStyle=sc.city[0];g.fillRect(x,h-bh,bw,bh);
      for(let y=h-bh+14;y<h-10;y+=22)for(let xx=x+8;xx<x+bw-12;xx+=16)if(R()<.55){g.fillStyle=sc.city[1+((R()*(sc.city.length-1))|0)];g.fillRect(xx,y,8,11)}
      if(R()<.6){g.fillStyle=sc.city[1+((R()*(sc.city.length-1))|0)];g.fillRect(x+bw*.3,h-bh+30,16,90+R()*80)}x+=bw+4}}
  if(sc.houses){for(const [x,s] of [[120,1],[380,1.3],[650,1.1]]){g.fillStyle='#4b3b33';g.fillRect(x-80*s,470-70*s,160*s,90*s+60);g.fillStyle='#6d5546';g.beginPath();g.moveTo(x-110*s,470-60*s);g.lineTo(x,470-230*s);g.lineTo(x+110*s,470-60*s);g.fill();
      g.fillStyle='#f3f6f8';g.beginPath();g.moveTo(x-112*s,470-58*s);g.lineTo(x,470-232*s);g.lineTo(x+112*s,470-58*s);g.lineTo(x+60*s,470-110*s);g.lineTo(x,470-150*s);g.lineTo(x-60*s,470-110*s);g.fill();
      g.fillStyle='#f2c46b';g.fillRect(x-30*s,470-40*s,22*s,22*s);g.fillRect(x+10*s,470-40*s,22*s,22*s)}
    g.fillStyle='#eef2f5';g.fillRect(0,520,w,80)}
  if(sc.torii){const [x,s,col]=sc.torii;for(let i=0;i<(sc.tunnel||1);i++){const k=s*(1-i*.16),tx=x+i*18,ty=480-i*30;g.fillStyle=col;g.fillRect(tx-90*k,ty-260*k,22*k,260*k+120);g.fillRect(tx+68*k,ty-260*k,22*k,260*k+120);g.fillRect(tx-110*k,ty-215*k,220*k,16*k);g.beginPath();g.moveTo(tx-135*k,ty-262*k);g.quadraticCurveTo(tx,ty-245*k,tx+135*k,ty-262*k);g.lineTo(tx+130*k,ty-240*k);g.quadraticCurveTo(tx,ty-228*k,tx-130*k,ty-240*k);g.fill();g.fillStyle='#1d1b1c';g.fillRect(tx-140*k,ty-275*k,280*k,14*k);g.fillStyle=col}}
  if(sc.canal){g.fillStyle='#2a3350';g.fillRect(0,330,w,40);for(let x=0;x<w;x+=120){g.fillStyle='#3a405e';g.fillRect(x+10,250,100,80);g.fillStyle='#ffb85c';g.beginPath();g.arc(x+60,250,6,0,7);g.fill();g.fillRect(x+58,380+R()*60,4,120)}}
  if(sc.dots){const [col,n,size]=sc.dots;g.fillStyle=col;for(let i=0;i<n;i++){g.globalAlpha=.5+R()*.5;g.beginPath();g.arc(R()*w,R()*h*.75,2+R()*size,0,7);g.fill()}g.globalAlpha=1}
  return c;
}
const SAMPLES=[
 ["Shinjuku at night",35.6938,139.7034,"2025-03-28T21:10",{sky:["#0b0a1e","#271238"],city:["#0d0c18","#ff3fa4","#38e1ff","#ffd34d","#7b5cff"]}],
 ["Sumida river blossom",35.7110,139.8000,"2025-03-29T07:40",{sky:["#fbe3ec","#f8c6d6"],hills:[["#f4b6c9",360,40],["#e98fab",450,30]],dots:["#fff0f5",260,6]}],
 ["Fuji from Lake Kawaguchi",35.5167,138.7517,"2025-03-30T06:20",{sky:["#f6b26b","#fbe3b0"],sun:[720,120,46,"#fff1c7"],fuji:"#6a5a7a",hills:[["#4b3f52",500,20]],sea:[500,"#e9b27a","#a1705a"]}],
 ["Arashiyama bamboo grove",35.0170,135.6713,"2025-04-01T09:00",{sky:["#cfe3b4","#9cc27a"],bamboo:["#4f7d3a","#6a9a45","#3d6a2e","#85b25a"]}],
 ["Fushimi Inari gates",34.9671,135.7727,"2025-04-01T16:30",{sky:["#7a4630","#b86a42"],hills:[["#5a3a2c",560,10]],torii:[450,1.6,"#e0452c"],tunnel:4}],
 ["Deer in Nara park",34.6851,135.8430,"2025-04-02T11:00",{sky:["#d8ecc7","#b4d39a"],hills:[["#6f9a4f",330,40],["#4f7d3a",430,30],["#3d6a2e",520,20]]}],
 ["Dotonbori lights",34.6687,135.5013,"2025-04-02T20:30",{sky:["#120820","#2b0f2e"],city:["#140b1a","#ffcc33","#ff4b6e","#39d3ff"],sea:[520,"#2b1240","#0d0614"]}],
 ["Itsukushima torii at sunset",34.2960,132.3198,"2025-04-04T18:10",{sky:["#e0723c","#f7c35f"],sun:[220,330,60,"#ffe08a"],hills:[["#7a3f35",380,30]],sea:[400,"#d77a3f","#7a3a2d"],torii:[560,.9,"#b8331f"]}],
 ["Kenroku-en garden",36.5621,136.6627,"2025-04-06T10:00",{sky:["#fde8ef","#f5c4d2"],hills:[["#f1a9bf",300,50],["#e692ae",420,40],["#9fbf86",540,15]],dots:["#ffffff",180,5]}],
 ["Shirakawa-go at dawn",36.2578,136.9063,"2025-04-07T06:30",{sky:["#dfe8ee","#f4f6f8"],hills:[["#c8d2da",330,50],["#e6ecf0",420,30]],houses:1}],
 ["Otaru canal",43.1977,140.9940,"2025-04-09T18:40",{sky:["#142047","#2f4f9e"],canal:1,sea:[370,"#1a2a5a","#0c1432"]}],
 ["Kabira Bay",24.4485,124.1440,"2025-04-12T12:00",{sky:["#5fb8e8","#bfe6f7"],hills:[["#3f8f4a",300,25]],sea:[330,"#2bc4c4","#0f7fa8"],sun:[740,90,40,"#ffffff"]}]
];

/* ---------- state ---------- */
let pub=null,photos=[],sel=null,mood='all',order='hue',dayIdx=0,days=[],placing=false,playT=null,busy=false;
const st=(()=>{try{return localStorage}catch(e){return null}})();
/* search by place: the typed words must start a word of the photo's place name, so "kyoto" finds Kyoto and not "Tokyo Tower" */
let pq='',pqRaw='';
const words=t=>' '+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const hay=p=>p._hay??(p._hay=label(p)==='Unplaced photo'?'':words(label(p)));
const has=(p,q)=>hay(p).includes(q);
const hit=p=>!pq||has(p,pq);
/* Colour and mood on the published page is vertical photos only (the owner's choice); the map keeps every photo until a mood is picked */
const vert=p=>!pub||p.ar<1;
const inF=p=>(mood==='all'||vert(p)&&(mood==='fav'?!!p.fav:p.mood===mood))&&hit(p);
const inM=p=>vert(p)&&inF(p);
try{order=st?.getItem('jpa-order')||'hue'}catch(e){}

/* IndexedDB, device-only: "photos" holds details + a small thumbnail, "full" holds the 1600 px image */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((ok,no)=>{try{const r=indexedDB.open('japan-photo-atlas',2);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('photos'))d.createObjectStore('photos',{keyPath:'id'});if(!d.objectStoreNames.contains('full'))d.createObjectStore('full',{keyPath:'id'})};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}});return dbp}
async function tx(names,mode,fn){try{const d=await db();return await new Promise((ok,no)=>{const t=d.transaction(names,mode),r=fn(...names.map(n=>t.objectStore(n)));t.oncomplete=()=>ok(r?.result);t.onerror=()=>no(t.error)})}catch(e){return null}}
const meta=p=>{const {turl,url,_pl,...rest}=p;return rest};
const save=(p,full)=>tx(['photos','full'],'readwrite',(a,b)=>{a.put(meta(p));if(full)b.put({id:p.id,blob:full})});
const drop=ids=>tx(['photos','full'],'readwrite',(a,b)=>{for(const id of ids){a.delete(id);b.delete(id)}});
const getFull=id=>tx(['full'],'readonly',s=>s.get(id));

function setStatus(t){$('status').textContent=t}
const nf=n=>n.toLocaleString();

/* ---------- duplicate fingerprints ---------- */
const hc=document.createElement('canvas');hc.width=9;hc.height=8;const hx=hc.getContext('2d',{willReadFrequently:true});
function dhash(src){hx.drawImage(src,0,0,9,8);const d=hx.getImageData(0,0,9,8).data,g=[];for(let i=0;i<d.length;i+=4)g.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11);
  let a=0,b=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const bit=g[y*9+x]>g[y*9+x+1]?1:0,i=y*8+x;if(i<32)a=(a|bit<<i)>>>0;else b=(b|bit<<(i-32))>>>0}return[a,b]}
const pc=v=>{v-=v>>>1&0x55555555;v=(v&0x33333333)+(v>>>2&0x33333333);return((v+(v>>>4)&0xF0F0F0F)*0x1010101)>>>24};
const ham=(p,q)=>pc(p.dh[0]^q.dh[0])+pc(p.dh[1]^q.dh[1]);
const fkey=f=>f.name+'|'+f.size+'|'+f.lastModified;
/* same picture: same file, or near-identical pixels taken at the same moment (or a copy that lost its date) */
function isDup(p,q){if(p.fk&&p.fk===q.fk)return true;if(!p.dh||!q.dh||Math.abs((p.ar||1.5)-(q.ar||1.5))>.03)return false;
  const h=ham(p,q);if(h>5)return false;if(p.timeGuess||q.timeGuess)return h<=6;return Math.abs(p.time-q.time)<1500}
/* lookalikes for review: very similar pixels within 10 minutes (bursts, re-edits, copies) */
function isLike(p,q){if(isDup(p,q))return true;if(!p.dh||!q.dh||Math.abs((p.ar||1.5)-(q.ar||1.5))>.06)return false;
  if(ham(p,q)>6)return false;return p.time==null||q.time==null||p.timeGuess||q.timeGuess||Math.abs(p.time-q.time)<6e5}

/* ---------- loading files ---------- */
function toCanvas(src,max){const s=Math.min(1,max/Math.max(src.width,src.height)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(src.width*s));c.height=Math.max(1,Math.round(src.height*s));c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c}
const blobOf=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
async function decode(f){try{return await createImageBitmap(f)}catch(e){return await new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{ok(im);URL.revokeObjectURL(u)};im.onerror=()=>{no();URL.revokeObjectURL(u)};im.src=u})}}
async function addFiles(list){
  if(pub)return;
  if(busy)return setStatus('Still adding the last batch. Wait for it to finish, then add more.');
  const files=[...list].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
  if(!files.length)return;
  busy=true;try{navigator.storage?.persist?.()}catch(e){}
  if(photos.some(p=>p.sample)){photos=[];sel=null;refresh(false)}
  /* the photo-details reader loads only here, when someone adds photos; visitors never download it */
  if(!window.exifr)await new Promise(ok=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/lite.umd.js';s.onload=s.onerror=ok;document.head.appendChild(s)});
  const keys=new Set(photos.map(p=>p.fk).filter(Boolean));
  const fresh=[];let ok=0,dup=0,bad=[],nogps=0,next=0,done=0,lastDraw=0;const t0=performance.now();
  const work=async()=>{while(next<files.length){const f=files[next++];
    try{
      if(keys.has(fkey(f))){dup++;continue}keys.add(fkey(f));
      let ex={};try{ex=await exifr.parse(f,{gps:true,tiff:true,exif:true})||{}}catch(e){}
      const bmp=await decode(f),c=toCanvas(bmp,1600);bmp.close?.();
      const th=toCanvas(c,400),t=ex.DateTimeOriginal||ex.CreateDate,good=t instanceof Date&&!isNaN(t);
      const p={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:f.name,fk:fkey(f),size:f.size,
        lat:Number.isFinite(ex.latitude)?ex.latitude:null,lon:Number.isFinite(ex.longitude)?ex.longitude:null,
        time:good?t.getTime():(f.lastModified||null),timeGuess:!good,
        cam:[ex.Make,ex.Model].filter(Boolean).join(' ').replace(/^(\w+) \1/i,'$1'),lens:ex.LensModel||'',
        f:ex.FNumber,exp:ex.ExposureTime,iso:ex.ISO,fl:ex.FocalLength,fl35:ex.FocalLengthIn35mmFormat||null,ar:c.width/c.height,dh:dhash(th),...analyze(c)};
      if(photos.some(q=>isDup(p,q))||fresh.some(q=>isDup(p,q))){dup++;continue}fresh.push(p);
      const [full,thumb]=await Promise.all([blobOf(c,.88),blobOf(th,.8)]);
      p.thumb=thumb;p.turl=URL.createObjectURL(thumb);photos.push(p);await save(p,full);ok++;if(p.lat==null)nogps++;
      if(!sel)sel=p.id;
    }catch(e){bad.push(f.name)}
    finally{done++;const el=(performance.now()-t0)/1000,left=Math.round(el/done*(files.length-done));
      setStatus(`Adding ${nf(done)} of ${nf(files.length)}`+(left>5?` · about ${left>90?Math.round(left/60)+' min':left+' s'} left`:'')+(dup?` · ${nf(dup)} duplicates skipped`:''));
      if(performance.now()-lastDraw>4000){lastDraw=performance.now();refresh(false)}}
  }};
  await Promise.all([work(),work(),work()]);busy=false;
  let used='';try{const e=await navigator.storage?.estimate?.();if(e?.usage)used=` · using ${(e.usage/1e9).toFixed(e.usage>1e9?1:2)} GB on this device`}catch(e){}
  setStatus(`Added ${nf(ok)} photo${ok===1?'':'s'}`+(dup?` · skipped ${nf(dup)} duplicate${dup===1?'':'s'}`:'')+(nogps?` · ${nf(nogps)} without GPS`:'')+(bad.length?` · couldn't open ${bad.length>3?nf(bad.length)+' files':bad.join(', ')} (try exporting as JPEG)`:'')+used);
  refresh(true);
}
$('files').addEventListener('change',e=>{addFiles(e.target.files);e.target.value=''});
let dc=0;
addEventListener('dragenter',e=>{if(e.dataTransfer?.types?.includes('Files')){dc++;$('drop').classList.add('on')}});
addEventListener('dragleave',()=>{if(--dc<=0){dc=0;$('drop').classList.remove('on')}});
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();dc=0;$('drop').classList.remove('on');if(e.dataTransfer?.files?.length)addFiles(e.dataTransfer.files)});

/* ---------- helpers ---------- */
let tl=null;
const byTime=()=>tl||(tl=photos.slice().sort((a,b)=>(a.time??9e15)-(b.time??9e15)));
const dkey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmtDay=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'})};
const fmtTime=t=>new Date(t).toLocaleString(undefined,{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const fmtExp=e=>e>=1?e+' s':'1/'+Math.round(1/e)+' s';
const cur=()=>photos.find(p=>p.id===sel);
const pname=p=>p._pl||(p._pl=placeName(p));
const label=p=>p.sample?p.title:pname(p);
/* portrait photos get a tall frame and tall tiles; landscape stay wide */
function shape(ar){const s=$('shot');s.style.setProperty('--ar',String(ar));s.classList.toggle('tall',ar<1)}
const tile=ar=>{ar=Math.min(Math.max(ar||1.5,.5),2.4);return`flex:${ar.toFixed(3)} 1 ${Math.round(ar*130)}px;aspect-ratio:${ar.toFixed(3)}`};
$('vimg').addEventListener('load',e=>{const p=cur(),im=e.target;if(p&&im.naturalWidth&&!p.ar){p.ar=im.naturalWidth/im.naturalHeight;shape(p.ar)}});
/* full-size images load only when viewed; a few stay cached */
const fullCache=new Map();
async function fullUrl(p){if(p.sample)return p.url;if(p.full)return p.full;if(fullCache.has(p.id))return fullCache.get(p.id);
  const r=await getFull(p.id);if(!r?.blob)return p.turl;const u=URL.createObjectURL(r.blob);fullCache.set(p.id,u);
  if(fullCache.size>8){const [k,v]=fullCache.entries().next().value;URL.revokeObjectURL(v);fullCache.delete(k)}return u}

/* ---------- map ---------- */
const svg=$('map');let vb={x:0,y:0,w:W,h:H},raf=0,clus=[];
function setVB(){svg.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);if(!raf)raf=requestAnimationFrame(()=>{raf=0;drawPins()})}
function fit(list,min=60,anim){
  const pts=(Array.isArray(list)?list:photos).filter(p=>p.lat!=null);
  let x0=150,x1=W,y0=0,y1=640;
  if(pts.length){x0=Infinity;x1=-Infinity;y0=Infinity;y1=-Infinity;for(const p of pts){const x=X(p.lon),y=Y(p.lat);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const r=svg.getBoundingClientRect(),asp=(r.width||600)/(r.height||500);
  let w=Math.max(x1-x0,min)*1.25,h=Math.max(y1-y0,min)*1.25;
  if(w/h<asp)w=h*asp;else h=w/asp;
  glide({x:(x0+x1)/2-w/2,y:(y0+y1)/2-h/2,w,h},anim);
}
/* the replay camera glides between days instead of jumping */
let glideT=0;const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function glide(to,anim){cancelAnimationFrame(glideT);if(!anim||calm()){vb=to;setVB();return}
  const from={...vb},t0=performance.now(),D=600;
  const f=now=>{const k=Math.min(1,(now-t0)/D),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    vb={x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e,w:from.w+(to.w-from.w)*e,h:from.h+(to.h-from.h)*e};setVB();if(k<1)glideT=requestAnimationFrame(f)};
  glideT=requestAnimationFrame(f)}
function scale(){const r=svg.getBoundingClientRect();return Math.max(vb.w/(r.width||1),vb.h/(r.height||1))}
/* nearby photos merge into one numbered circle; zoom in to split them */
function drawPins(){
  const s=scale(),endT=dayEnd(),loc=byTime().filter(p=>p.lat!=null);
  $('vp').querySelector('.land').style.strokeWidth=1*s;
  /* one route per trip: the line breaks where more than 2 days pass between photos */
  {let d='',last=null;for(const p of loc){if(p.time==null||p.time>endT)continue;
    d+=(last==null||p.time-last>2*864e5?'M':'L')+X(p.lon).toFixed(1)+','+Y(p.lat).toFixed(1);last=p.time}
   $('route').setAttribute('d',d)}
  const rt=$('route');
  rt.style.strokeWidth=2.5*s;rt.style.strokeDasharray=`${6*s} ${5*s}`;
  /* zoomed in far enough, pins turn into little prints of the photos */
  const th=s<=THS,cell=(th?54:30)*s,x0=vb.x-cell,x1=vb.x+vb.w+cell,y0=vb.y-cell,y1=vb.y+vb.h+cell,B=new Map();let me=null;
  for(const p of loc){if(!inF(p))continue;if(p.id===sel){me=p;continue}
    const x=X(p.lon),y=Y(p.lat);if(x<x0||x>x1||y<y0||y>y1)continue;
    let b;if(th){const D=cell*cell;for(const c of B.values()){const n=c.ps.length,dx=c.sx/n-x,dy=c.sy/n-y;if(dx*dx+dy*dy<D){b=c;break}}}
    else{const k=Math.floor(x/cell)+','+Math.floor(y/cell);b=B.get(k)}
    if(!b)B.set(th?p.id:Math.floor(x/cell)+','+Math.floor(y/cell),b={sx:0,sy:0,ps:[],early:0});
    b.sx+=x;b.sy+=y;b.ps.push(p);if(!(p.time!=null&&p.time>endT))b.early++}
  clus=[...B.values()];
  /* prints: merge groups that still sit on top of each other */
  if(th)for(let i=0;i<clus.length;i++)for(let j=i+1;j<clus.length;j++){const a=clus[i],c=clus[j],na=a.ps.length,nc=c.ps.length,dx=a.sx/na-c.sx/nc,dy=a.sy/na-c.sy/nc;
    if(dx*dx+dy*dy<cell*cell){a.sx+=c.sx;a.sy+=c.sy;a.ps=a.ps.concat(c.ps).sort((u,v)=>(u.time??0)-(v.time??0));a.early+=c.early;clus.splice(j,1);j=i}}
  svg.classList.toggle('prints',th);
  if(th){const box=$('pins'),badges=[];box.replaceChildren();
    clus.forEach((b,i)=>{const n=b.ps.length,p=b.ps[n-1],g=print(p,b.sx/n,b.sy/n,44*s,s);
      g.setAttribute('opacity',b.early?1:.28);
      if(n>1){g.removeAttribute('data-id');g.dataset.k=i;g.lastChild.textContent=`${n} photos around ${pname(p)}, click to zoom in`;
        const bx=+g.dataset.bx,by=+g.dataset.by;
        badges.push(`<g class="pin" data-k="${i}" opacity="${b.early?1:.28}"><circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${10*s}" fill="${esc(p.sw)}" stroke-width="${2*s}"></circle><text class="n" x="${bx.toFixed(1)}" y="${(by+4*s).toFixed(1)}" font-size="${11*s}" stroke-width="${2.5*s}" text-anchor="middle">${n}</text></g>`)}
      else{g.removeAttribute('data-k');g.dataset.id=p.id;g.lastChild.textContent=label(p)+(p.approx?' (approximate)':'')}
      box.appendChild(g)});
    let html=badges.join('');
    if(me){const g=print(me,X(me.lon),Y(me.lat),64*s,s);g.classList.add('sel');g.removeAttribute('data-k');g.dataset.id=me.id;g.removeAttribute('opacity');g.lastChild.textContent=label(me);box.appendChild(g);
      html+=`<text x="${(+g.dataset.rx+8*s).toFixed(1)}" y="${(Y(me.lat)+5*s).toFixed(1)}" font-size="${14*s}" stroke-width="${3*s}">${esc(me.where?me.where.split(',')[0]:pname(me))}</text>`}
    box.insertAdjacentHTML('beforeend',html);return}
  for(const g of PR.values())g.classList.remove('sel');
  let html=clus.map((b,i)=>{const n=b.ps.length,p=b.ps[n-1],op=b.early?1:.28;
    if(n===1)return`<circle class="pin" data-id="${esc(p.id)}" cx="${X(p.lon).toFixed(1)}" cy="${Y(p.lat).toFixed(1)}" r="${7*s}" fill="${esc(p.sw)}" stroke-width="${2*s}" opacity="${op}"><title>${esc(label(p))}${p.approx?' (approximate)':''}</title></circle>`;
    const cx=b.sx/n,cy=b.sy/n,r=(10+Math.min(9,Math.log2(n)*2))*s;
    return`<g class="pin" data-k="${i}" opacity="${op}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${esc(p.sw)}" stroke-width="${2*s}"><title>${n} photos around ${esc(pname(p))}, click to zoom in</title></circle><text class="n" x="${cx.toFixed(1)}" y="${(cy+4*s).toFixed(1)}" font-size="${11*s}" stroke-width="${2.5*s}" text-anchor="middle">${n>999?Math.round(n/100)/10+'k':n}</text></g>`}).join('');
  if(me)html+=`<circle class="pin sel" data-id="${esc(me.id)}" cx="${X(me.lon).toFixed(1)}" cy="${Y(me.lat).toFixed(1)}" r="${11*s}" fill="${esc(me.sw)}" stroke-width="${3.5*s}"><title>${esc(label(me))}</title></circle><text x="${(X(me.lon)+14*s).toFixed(1)}" y="${(Y(me.lat)+5*s).toFixed(1)}" font-size="${14*s}" stroke-width="${3*s}">${esc(me.where?me.where.split(',')[0]:pname(me))}</text>`;
  $('pins').innerHTML=html;
}
/* one print per photo, kept between redraws so its picture never reloads while the map moves */
const THS=.45,PR=new Map(),SVGNS='http://www.w3.org/2000/svg';
function print(p,cx,cy,L,s){let g=PR.get(p.id);
  if(!g){g=document.createElementNS(SVGNS,'g');g.setAttribute('class','pin print');
    const r=document.createElementNS(SVGNS,'rect'),im=document.createElementNS(SVGNS,'image'),t=document.createElementNS(SVGNS,'title');
    im.setAttribute('preserveAspectRatio','xMidYMid slice');im.setAttribute('href',p.turl);g.append(r,im,t);PR.set(p.id,g)}
  g.classList.remove('sel');
  const ar=Math.min(Math.max(p.ar||1.5,.62),1.6),w=ar>=1?L:L*ar,h=ar>=1?L/ar:L,m=3*s,x=cx-w/2,y=cy-h/2,[r,im]=g.children;
  r.setAttribute('x',(x-m).toFixed(2));r.setAttribute('y',(y-m).toFixed(2));r.setAttribute('width',(w+2*m).toFixed(2));r.setAttribute('height',(h+2*m).toFixed(2));
  r.setAttribute('stroke-width',(1*s).toFixed(3));
  im.setAttribute('x',x.toFixed(2));im.setAttribute('y',y.toFixed(2));im.setAttribute('width',w.toFixed(2));im.setAttribute('height',h.toFixed(2));
  g.dataset.bx=x+w+m;g.dataset.by=y-m;g.dataset.rx=x+w+m;return g}
function zoomAt(f,cxp,cyp){
  const nw=Math.min(Math.max(vb.w*f,4),W*2.2),k=nw/vb.w;
  vb={x:cxp-(cxp-vb.x)*k,y:cyp-(cyp-vb.y)*k,w:nw,h:vb.h*k};setVB();
}
function toSvg(e){const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())}
/* the page keeps scrolling over the map: zoom with Ctrl + scroll (or a trackpad pinch), and two fingers on a phone */
const coarse=matchMedia('(pointer:coarse)').matches,mac=/Mac|iP/.test(navigator.platform||'');
const TIP=coarse?'Pinch with two fingers to zoom in on the photos':'Drag to move, '+(mac?'⌘':'Ctrl')+' + scroll to zoom in on the photos';
$('tip').textContent=TIP;
let hintT=0;function hint(t){const h=$('mhint');h.textContent=t;h.classList.add('on');clearTimeout(hintT);hintT=setTimeout(()=>h.classList.remove('on'),1300)}
svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey){hint((mac?'⌘':'Ctrl')+' + scroll to zoom the map');return}
  e.preventDefault();cancelAnimationFrame(glideT);const p=toSvg(e);zoomAt(e.deltaY>0?1.18:1/1.18,p.x,p.y)},{passive:false});
const ptrs=new Map();let moved=0,pinch=null;
svg.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;cancelAnimationFrame(glideT);svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)}}});
svg.addEventListener('pointermove',e=>{
  if(!ptrs.has(e.pointerId))return;const last=ptrs.get(e.pointerId),dx=e.clientX-last.x,dy=e.clientY-last.y;
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});moved+=Math.abs(dx)+Math.abs(dy);
  if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(d>0){const m=toSvg({clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2});zoomAt(pinch.d/d,m.x,m.y);pinch.d=d}return}
  if(moved>4){svg.style.cursor='grabbing';const s=scale();vb.x-=dx*s;vb.y-=dy*s;setVB()}
});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;svg.style.cursor=''};
svg.addEventListener('pointerup',e=>{if(e.pointerType==='touch')return;
  const wasClick=moved<6&&ptrs.size===1;up(e);if(wasClick)mapTap(e)});
function mapTap(e){
  if(placing){const p=toSvg(e);applyPlace(LAT(p.y),LON(p.x),null);return}
  const t=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.pin');if(!t||!svg.contains(t))return;
  if(t.dataset.id)return select(t.dataset.id);
  const b=clus[+t.dataset.k];if(!b)return;const n=b.ps.length,cx=b.sx/n,cy=b.sy/n;
  if(vb.w<=6){select(b.ps[n-1].id);return}
  vb.x=cx-vb.w/2;vb.y=cy-vb.h/2;zoomAt(1/2.5,cx,cy);
}
/* touch: one finger scrolls the page, two fingers move and zoom the map, a tap picks a pin */
let tch=null,tap=null;
const mid=t=>({clientX:(t[0].clientX+t[1].clientX)/2,clientY:(t[0].clientY+t[1].clientY)/2}),dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
svg.addEventListener('touchstart',e=>{cancelAnimationFrame(glideT);
  if(e.touches.length>=2){e.preventDefault();tap=null;tch={d:dist(e.touches),m:mid(e.touches)}}
  else{const t=e.touches[0];tap={x:t.clientX,y:t.clientY};tch=null}},{passive:false});
svg.addEventListener('touchmove',e=>{
  if(e.touches.length>=2&&tch){e.preventDefault();const d=dist(e.touches),m=mid(e.touches),s=scale();
    vb.x-=(m.clientX-tch.m.clientX)*s;vb.y-=(m.clientY-tch.m.clientY)*s;const c=toSvg(m);if(d>0)zoomAt(tch.d/d,c.x,c.y);else setVB();tch={d,m};return}
  const t=e.touches[0];if(tap&&Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>10){tap=null;hint('Use two fingers to move the map')}},{passive:false});
svg.addEventListener('touchend',e=>{if(e.touches.length<2)tch=null;
  if(tap&&!e.touches.length){const t=e.changedTouches[0];tap=null;e.preventDefault();mapTap(t)}},{passive:false});
svg.addEventListener('touchcancel',()=>{tch=null;tap=null});
svg.addEventListener('pointercancel',up);
$('zin').onclick=()=>zoomAt(1/1.5,vb.x+vb.w/2,vb.y+vb.h/2);
$('zout').onclick=()=>zoomAt(1.5,vb.x+vb.w/2,vb.y+vb.h/2);
$('zfit').onclick=()=>fit(null,60,true);
const roMap=new ResizeObserver(()=>drawPins());roMap.observe(svg);

/* ---------- timeline ---------- */
function buildDays(){days=[...new Set(photos.filter(p=>p.time!=null&&p.lat!=null).map(p=>dkey(p.time)))].sort();
  const d=$('day');d.max=days.length;if(dayIdx>days.length||dayIdx===0)dayIdx=days.length;d.value=dayIdx;d.disabled=!days.length;$('play').disabled=days.length<2;dayLabel()}
function dayEnd(){if(!days.length||dayIdx>=days.length)return Infinity;if(dayIdx===0)return -Infinity;const [y,m,d]=days[dayIdx-1].split('-').map(Number);return new Date(y,m-1,d,23,59,59,999).getTime()}
function dayLabel(){$('dayl').textContent=!days.length?'No dated photos':dayIdx>=days.length?`All ${days.length} days`:dayIdx===0?'Start':`Day ${dayIdx} · ${fmtDay(days[dayIdx-1])}`}
$('day').addEventListener('input',e=>{dayIdx=+e.target.value;dayLabel();drawPins();stopPlay()});
function stopPlay(){clearInterval(playT);playT=null;$('play').textContent='Play'}
$('play').onclick=()=>{if(playT)return stopPlay();if(dayIdx>=days.length)dayIdx=0;$('play').textContent='Pause';
  const step=()=>{dayIdx++;$('day').value=dayIdx;dayLabel();
    const today=byTime().filter(p=>p.time!=null&&p.lat!=null&&dkey(p.time)===days[dayIdx-1]);
    if(today.length){sel=today[today.length-1].id;showViewer();markSel();fit(today,24,true)}drawPins();if(dayIdx>=days.length){stopPlay();setTimeout(()=>fit(null,60,true),900)}};
  step();playT=setInterval(step,1300)};

/* ---------- viewer ---------- */
function select(id,scroll){if(placing&&id!==sel)closePlacer();sel=id;showViewer();drawPins();markSel();if(scroll)$('viewer').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})}
function markSel(){
  for(const el of document.querySelectorAll('#grid .sel,#wheel .sel'))el.classList.remove('sel');
  const g=$('grid').querySelector(`[data-id="${CSS.escape(sel||'')}"]`);g?.classList.add('sel');
  const w=$('wheel').querySelector(`[data-id="${CSS.escape(sel||'')}"]`);if(w){w.classList.add('sel');w.parentNode.appendChild(w)}
}
function showViewer(){
  const p=cur(),list=byTime();
  if(!p){$('vimg').removeAttribute('src');$('vplace').textContent='No photos yet';$('vmeta').innerHTML='';$('vpal').innerHTML='';$('vpos').textContent='';return}
  shape(p.ar||1.5);
  /* published: the browser picks the size that fits (a phone gets the 800 px copy, not the 1600 px one) */
  {const v=$('vimg');if(pub&&p.murl){v.sizes='(min-width:861px) 520px, 60vw';v.srcset=`${p.turl} 400w, ${p.murl} 800w`+(p.full?`, ${p.full} 1600w`:'');v.src=p.murl}else{v.removeAttribute('srcset');v.src=p.turl||p.url}}$('vimg').alt=label(p);$('vtag').hidden=!p.sample;{const sp=$('vstamp');if(p.time!=null&&!p.timeGuess){const d=new Date(p.time);sp.textContent="'"+String(d.getFullYear()).slice(2)+' '+(d.getMonth()+1)+' '+d.getDate();sp.hidden=false}else sp.hidden=true}
  if(!p.sample&&!(pub&&p.murl))fullUrl(p).then(u=>{if(sel===p.id&&u)$('vimg').src=u});
  $('vplace').textContent=label(p);
  const i=list.indexOf(p);$('vpos').textContent=`${nf(i+1)} of ${nf(list.length)}`;
  $('vpal').innerHTML=p.pal.map(c=>`<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('');
  const m=MOOD[p.mood],set=[p.f&&'f/'+(+p.f).toFixed(1).replace(/\.0$/,''),p.exp&&fmtExp(p.exp),p.iso&&'ISO '+p.iso,p.fl&&Math.round(p.fl)+' mm'+(p.fl35&&Math.round(p.fl35)!==Math.round(p.fl)?` (${Math.round(p.fl35)} mm equiv.)`:'')].filter(Boolean).join(' · ');
  const rows=[
    ['Place',p.approx?p.where+' (pinned at the landmark: the photo has no GPS)':p.lat!=null?pname(p):p.where?p.where+' (no map pin: the photo has no GPS)':'No GPS in this photo'],
    ['Taken',p.time!=null?fmtTime(p.time)+(p.timeGuess?' (file date)':''):'Unknown'],
    ['Mood',`<span class="mood"><span class="dot" style="background:${m.c}"></span>${esc(m.n)}</span>`,1],
    p.cam&&['Camera',p.cam],p.lens&&['Lens',p.lens],set&&['Settings',set],
    p.lat!=null&&!p.approx&&['Position',p.lat.toFixed(4)+'°N, '+p.lon.toFixed(4)+'°E'],
    !p.sample&&p.name&&['File',p.name]].filter(Boolean);
  const dl=rs=>rs.map(r=>`<dt>${r[0]}</dt><dd>${r[2]?r[1]:esc(r[1])}</dd>`).join('');
  /* published: visitors see where, when and one settings line; the rest folds under More details */
  if(pub){const short=[['Place',label(p)+(p.approx?' (near the landmark)':'')],rows.find(r=>r[0]==='Taken'),set&&['Settings',set]].filter(Boolean);
    const rest=rows.filter(r=>!['Place','Taken','Settings','File'].includes(r[0]));
    $('vmeta').innerHTML=dl(short);$('vmeta2').innerHTML=dl(rest);$('vextra').hidden=!rest.length}
  else{$('vmeta').innerHTML=dl(rows);$('vextra').hidden=true}
  $('prev').disabled=i<=0;$('next').disabled=i>=list.length-1;
  $('place').textContent=p.lat!=null?'Change place':'Set place';$('fav').hidden=!!p.sample;$('fav').setAttribute('aria-pressed',String(!!p.fav));$('fav').textContent=p.fav?'★ Favourite':'☆ Favourite';$('del').hidden=!!p.sample;coverUI();capUI(p,'vcapt','vcap');
  if(lb.open)drawLb();
  dispatchEvent(new Event('atlas-select'));
}
const stepSel=d=>{const l=byTime(),i=l.findIndex(p=>p.id===sel);const n=l[i+d];if(n)select(n.id)};
$('prev').onclick=()=>stepSel(-1);$('next').onclick=()=>stepSel(1);
addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(lb.open){if(e.key==='ArrowLeft')lbStep(-1);if(e.key==='ArrowRight')lbStep(1);if((e.key==='f'||e.key==='F')&&!pub&&!e.metaKey&&!e.ctrlKey)toggleFav();return}if((e.key==='f'||e.key==='F')&&!pub&&!e.metaKey&&!e.ctrlKey)toggleFav();if(e.key==='ArrowLeft')stepSel(-1);if(e.key==='ArrowRight')stepSel(1);if(e.key==='Escape'&&placing)closePlacer()});
/* placing a photo: type a place, paste coordinates, or click the map */
function sameDay(ph){if(ph?.time==null)return[];const k=dkey(ph.time);return photos.filter(p=>p!==ph&&p.lat==null&&p.time!=null&&dkey(p.time)===k)}
function openPlacer(){const ph=cur();if(!ph)return;placing=true;svg.classList.add('placing');$('tip').textContent='Click the map where this photo was taken (Esc to cancel)';
  $('placer').hidden=false;$('plq').value='';$('psug').innerHTML='';$('pguess').hidden=!(ai&&imgOK);const n=sameDay(ph).length;$('psamew').hidden=!n;
  $('psamel').textContent=`Also place the other ${nf(n)} unplaced photo${n===1?'':'s'} from ${ph.time!=null?fmtDay(dkey(ph.time)):'that day'}`;$('plq').focus()}
function closePlacer(){if(webCtl){webCtl.abort();webCtl=null}placing=false;svg.classList.remove('placing');$('placer').hidden=true;$('tip').textContent='Drag to move, scroll or pinch to zoom, click a pin'}
let sugs=[],ai=null,webOK=false,imgOK=false,webCtl=null;const webCache=new Map();
/* web search goes through Claude: only the typed text is sent, never the photo */
(async()=>{try{ai=await window.claude?.use?.('sample');if(ai){const l=await ai.limits();webOK=!!l?.webSearch;imgOK=!!l?.images}}catch(e){ai=null}})();
const sugHtml=x=>`${esc(x.n)}<small>${x.conf?esc([x.area,x.conf+' confidence'].filter(Boolean).join(' · ')):x.web?esc(x.area||'from the web'):x.coord?'coordinates':x.sight?'place to visit':'city or area'}</small>`;
function suggest(){if(webCtl){webCtl.abort();webCtl=null}const q=$('plq').value.trim();sugs=findPlaces(q);
  const web=ai&&q.length>2&&!sugs[0]?.coord?`<button type="button" class="web" data-web="1">Search the web for “${esc(q)}”<small>${webOK?'finds smaller places':'asks Claude'}</small></button>`:'';
  $('psug').innerHTML=(sugs.length?sugs.map((x,i)=>`<button type="button" role="option" data-i="${i}">${sugHtml(x)}</button>`).join('')
   :q.length>1?`<p>No match in the built-in list.${ai?' Search the web below,':' Try a nearby town or sight,'} paste coordinates, or click the map.</p>`:'')+web}
async function webFind(q){
  if(webCache.has(q))return showWeb(q,webCache.get(q));
  webCtl=new AbortController();const ctl=webCtl;
  $('psug').innerHTML=`<p class="busy">Searching the web for “${esc(q)}”…</p>`;
  const prompt=`A traveller wants to pin a photo on a map of Japan. They typed this place: "${q}"\n`+
   `Find where it is in Japan. Give up to 3 candidate places, best match first, with accurate coordinates of the place itself (decimal degrees, 4 decimals), taken from a reliable source.\n`+
   `Reply with JSON only, no other text: {"results":[{"name":"official English name","area":"town, prefecture","lat":0,"lon":0}]}. If nothing in Japan matches, reply {"results":[]}.`;
  try{const r=await ai(prompt,{webSearch:webOK,signal:ctl.signal,modelTier:'quick',cache:true});if(ctl!==webCtl)return;webCtl=null;
    let res=[];try{res=JSON.parse(r.text.slice(r.text.indexOf('{'),r.text.lastIndexOf('}')+1)).results||[]}catch(e){}
    res=res.filter(x=>Number.isFinite(+x.lat)&&Number.isFinite(+x.lon)&&+x.lat>20&&+x.lat<46.5&&+x.lon>122&&+x.lon<154.5&&x.name)
      .slice(0,3).map(x=>({n:String(x.name).slice(0,80),area:String(x.area||'').slice(0,80),la:+x.lat,lo:+x.lon,web:1}));
    const out={res,src:(r.sources||[]).filter(x=>/^https?:\/\//.test(x.url)).slice(0,3)};webCache.set(q,out);showWeb(q,out);
  }catch(e){if(ctl!==webCtl)return;webCtl=null;
    if(e?.code==='not_granted'){ai=null;suggest();return}
    $('psug').innerHTML=`<p>${e?.code==='rate_limited'?'Too many searches just now. Wait a minute and try again.':'The search didn\u2019t work this time. Try again, or paste coordinates.'}</p>`}
}
/* guess the place from the picture itself: only this one photo is sent, at 1024 px */
async function guessPhoto(){
  const ph=cur(),im=$('vimg');if(!ph||!im.naturalWidth)return;
  if(webCtl)webCtl.abort();webCtl=new AbortController();const ctl=webCtl;
  $('psug').innerHTML='<p class="busy">Looking at the photo…</p>';
  try{
    const sc=Math.min(1,1024/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    const blob=await blobOf(c,.85);
    const near=[...new Set(sameDayPlaced(ph).map(pname))].slice(0,3);
    const prompt=`This photo was taken somewhere in Japan${ph.time!=null&&!ph.timeGuess?' on '+fmtDay(dkey(ph.time)):''}.`+
      (near.length?` Other photos from the same day were taken around: ${near.join(', ')}.`:'')+
      `\nWork out where it was taken: look for landmarks, signs and text, architecture, terrain and coastline. Give up to 3 candidate places, best first, with the coordinates of the place itself (decimal degrees, 4 decimals), how confident you are (high, medium or low) and a short reason.\n`+
      `Reply with JSON only, no other text: {"results":[{"name":"English name","area":"town, prefecture","lat":0,"lon":0,"confidence":"high","why":"one short sentence"}]}. If you can't tell, reply {"results":[]}.`;
    const r=await ai(prompt,{images:[blob],signal:ctl.signal,modelTier:'default'});if(ctl!==webCtl)return;webCtl=null;
    let res=[];try{res=JSON.parse(r.text.slice(r.text.indexOf('{'),r.text.lastIndexOf('}')+1)).results||[]}catch(e){}
    res=res.filter(x=>Number.isFinite(+x.lat)&&Number.isFinite(+x.lon)&&+x.lat>20&&+x.lat<46.5&&+x.lon>122&&+x.lon<154.5&&x.name).slice(0,3)
      .map(x=>({n:String(x.name).slice(0,80),area:String(x.area||'').slice(0,60),la:+x.lat,lo:+x.lon,web:1,conf:/^(high|medium|low)$/i.test(x.confidence)?String(x.confidence).toLowerCase():'',why:String(x.why||'').slice(0,200)}));
    sugs=res;
    $('psug').innerHTML=res.length?res.map((x,i)=>`<button type="button" role="option" data-i="${i}">${sugHtml(x)}</button>`).join('')+
      (res[0].why?`<p class="why">${esc(res[0].why)}</p>`:'')+'<p class="src">A guess from the picture: check the pin after placing.</p>'
      :'<p>Claude couldn\u2019t tell where this was taken. Type a place or click the map.</p>';
  }catch(e){if(ctl!==webCtl)return;webCtl=null;
    if(e?.code==='not_granted'){imgOK=false;$('pguess').hidden=true;$('psug').innerHTML='';return}
    $('psug').innerHTML=`<p>${e?.code==='rate_limited'?'Too many requests just now. Wait a minute and try again.':'That didn\u2019t work this time. Try again, or type a place.'}</p>`}
}
function sameDayPlaced(ph){if(ph?.time==null)return[];const k=dkey(ph.time);return photos.filter(p=>p!==ph&&p.lat!=null&&p.time!=null&&dkey(p.time)===k)}
$('pguess').onclick=guessPhoto;
function showWeb(q,{res,src}){sugs=res;
  $('psug').innerHTML=res.length?res.map((x,i)=>`<button type="button" role="option" data-i="${i}">${sugHtml(x)}</button>`).join('')+
    (src.length?`<p class="src">Sources: ${src.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||new URL(x.url).hostname)}</a>`).join(' · ')}</p>`:'')+
    `<p class="src">Check the pin after placing; web results can be off.</p>`
   :`<p>Couldn\u2019t find “${esc(q)}” in Japan. Try adding the town name, paste coordinates, or click the map.</p>`}
async function applyPlace(lat,lon,where){const ph=cur();if(!ph)return closePlacer();
  const list=[ph,...(!$('psamew').hidden&&$('psame').checked?sameDay(ph):[])];
  for(const p of list){p.lat=lat;p.lon=lon;p.where=where||null;p._pl=null;if(!p.sample)await save(p)}
  closePlacer();setStatus(`Placed ${list.length>1?nf(list.length)+' photos':'1 photo'} at ${pname(ph)}`);refresh(false);
  vb.x=X(lon)-vb.w/2;vb.y=Y(lat)-vb.h/2;setVB()}
$('place').onclick=()=>$('placer').hidden?openPlacer():closePlacer();
$('pcancel').onclick=closePlacer;
$('plq').addEventListener('input',suggest);
$('plq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const q=$('plq').value.trim();if(sugs[0]){const x=sugs[0];applyPlace(x.la,x.lo,x.coord?null:x.n)}else if(ai&&q.length>2&&!webCtl)webFind(q)}if(e.key==='Escape')closePlacer()});
$('psug').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.web)return webFind($('plq').value.trim());const x=sugs[+b.dataset.i];if(x)applyPlace(x.la,x.lo,x.coord?null:x.n)});
async function removeIds(ids){
  const set=new Set(ids),l=byTime(),i=l.findIndex(p=>p.id===sel);
  for(const p of photos)if(set.has(p.id)){if(p.turl)URL.revokeObjectURL(p.turl);const u=fullCache.get(p.id);if(u){URL.revokeObjectURL(u);fullCache.delete(p.id)}}
  photos=photos.filter(p=>!set.has(p.id));await drop(ids);
  if(set.has(sel))sel=(l.slice(i+1).find(p=>!set.has(p.id))||l.slice(0,i).reverse().find(p=>!set.has(p.id)))?.id||null;
  if(!photos.length)loadSamples();refresh(false);
}
$('del').onclick=async()=>{const p=cur();if(!p)return;await removeIds([p.id]);setStatus('Removed '+p.name)};
let clearArm=0;
$('clear').onclick=async()=>{if(!clearArm){clearArm=1;$('clear').textContent='Tap again to remove all';setTimeout(()=>{clearArm=0;$('clear').textContent='Remove all'},3500);return}
  clearArm=0;$('clear').textContent='Remove all';await tx(['photos','full'],'readwrite',(a,b)=>{a.clear();b.clear()});
  photos.forEach(p=>p.turl&&URL.revokeObjectURL(p.turl));fullCache.forEach(u=>URL.revokeObjectURL(u));fullCache.clear();photos=[];sel=null;loadSamples();setStatus('All your photos were removed from this device. Showing samples.');refresh(true)};

/* ---------- colour wheel + grid ---------- */
function drawWheel(){
  const ps=photos.filter(vert),big=ps.length>600,on=inF;
  const dots=ps.map(p=>{const a=(p.h-90)*Math.PI/180,r=p.c<0.04?6:22+48*Math.min(1,p.c*2.2);
    return`<circle class="d${on(p)?'':' off'}" data-id="${esc(p.id)}" cx="${(Math.cos(a)*r).toFixed(1)}" cy="${(Math.sin(a)*r).toFixed(1)}" r="${big?2.6:5.5}" fill="${esc(p.sw)}"><title>${esc(label(p))} · ${esc(MOOD[p.mood].n)}</title></circle>`}).join('');
  $('wheel').innerHTML=`<circle class="g" r="22"/><circle class="g" r="46"/>${dots}`;
}
$('wheel').addEventListener('click',e=>{const t=e.target.closest('.d');if(t)select(t.dataset.id,true)});
function drawChips(){
  const ps=photos.filter(vert),n={};for(const p of ps)n[p.mood]=(n[p.mood]||0)+1;
  const nfav=pub?0:photos.filter(p=>p.fav).length;
  $('chips').innerHTML=`<button type="button" data-m="all" aria-pressed="${mood==='all'}">All <b>${nf(ps.length)}</b></button>`+
   (nfav?`<button type="button" data-m="fav" aria-pressed="${mood==='fav'}">★ Favourites <b>${nf(nfav)}</b></button>`:'')+
   MOODS.filter(m=>n[m.k]).map(m=>`<button type="button" data-m="${m.k}" aria-pressed="${mood===m.k}"><span class="dot" style="background:${m.c}"></span>${m.n} <b>${nf(n[m.k])}</b></button>`).join('');
}
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mood=b.dataset.m;drawChips();drawGrid();drawWheel();markSel();drawPins()});
function gridList(){const l=photos.filter(inM);
  if(order==='fl')return l.sort((a,b)=>(flOf(a)??9e9)-(flOf(b)??9e9)||(a.time??9e15)-(b.time??9e15));
  return order==='hue'?l.sort((a,b)=>(a.c<0.06)-(b.c<0.06)||a.h-b.h||a.l-b.l):l.sort((a,b)=>(a.time??9e15)-(b.time??9e15))}
/* focal length: the 35 mm equivalent when the photo recorded it, so phone and camera shots compare fairly */
const flOf=p=>{const v=+(p.fl35||p.fl);return v>0?Math.round(v):null};
const ORD={hue:'by colour',time:'by time',fl:'by focal length'};
/* the grid shows 150 tiles at a time and adds more as you scroll */
let PAGE=150;let gl=[],shown=0;
/* tiles load as they come near the screen (gridIO), so the ones in view never queue behind the rest.
   Phone tiles are half the screen wide; sizes says 34vw so 3x phones take the 400 px thumbnail (still about 2x sharp) instead of the 800 px copy */
const tileHtml=p=>`<button type="button" data-id="${esc(p.id)}" class="${p.id===sel?'sel':''}" style="${tile(p.ar)}" aria-label="${esc(label(p))}"><img data-src="${esc(p.turl||p.url)}"${p.murl?` data-srcset="${esc(p.turl)} 400w, ${esc(p.murl)} 800w" sizes="(max-width:600px) 34vw, 300px"`:''} alt="" decoding="async" style="background:${esc(p.sw)}"><i style="background:${esc(p.sw)}"></i>${order==='fl'&&flOf(p)?`<b class="fl">${flOf(p)} mm</b>`:''}${p.fav&&!pub?'<b class="star" aria-hidden="true">★</b>':''}</button>`;
/* ---------- search by place ---------- */
/* the place pages (app/data/areas.ts), passed in by the page as data-areas on #psearch */
const AREAS=(()=>{try{return JSON.parse($('psearch').dataset.areas||'[]')}catch(e){return[]}})();
const PSUG=['Tokyo','Fuji','Kyoto','Nikko','Kanazawa','Hokkaido','Toyama','Kumamoto','Hiroshima','Kamakura','Kawagoe','Nagano','Ibaraki','Kobe','Miyajima'];
/* the chips are built once; later only their pressed state changes, so a tap never lands on a button that was just replaced */
function drawPsearch(){
  const c=PSUG.map(w=>[w,photos.filter(p=>has(p,words(w))).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  $('pchips').innerHTML=c.map(([w,n])=>`<button type="button" data-w="${esc(w)}" aria-pressed="false">${esc(w)} <b>${nf(n)}</b></button>`).join('');
}
const pressChips=()=>$('pchips').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',pq===words(b.dataset.w)));
function setPlace(v,how){
  const raw=v.trim(),q=raw?words(raw):'';
  if(q===pq&&raw.toLowerCase()===pqRaw.toLowerCase()){if(how&&pq)window.track?.(how==='chip'?'place-'+pq.trim().replace(/ /g,'-'):'search');return}
  pqRaw=raw;pq=q;
  if($('pq').value.trim()!==pqRaw)$('pq').value=pqRaw;
  pressChips();drawGrid();drawWheel();markSel();drawPins();
  const placed=byTime().filter(p=>p.lat!=null&&hit(p));
  const list=byTime().filter(hit),res=$('pres'),strip=$('pstrip');
  /* the viewer beside the map always shows a match: a pinned one when there is one, else the first match */
  if(pq&&placed.length){fit(placed,60,true);if(!placed.some(p=>p.id===sel))select(placed[0].id)}
  else if(pq&&list.length){fit(photos,60,true);if(!list.some(p=>p.id===sel))select(list[0].id)}
  else if(!pq)fit(photos,60,true);
  res.hidden=!pq;strip.hidden=!pq||!list.length;
  if(pq){
    res.innerHTML=(list.length?`${nf(list.length)} photo${list.length===1?'':'s'} from <b>${esc(pqRaw)}</b>`:`No photos from <b>${esc(pqRaw)}</b> yet.`)+' <button type="button" id="pclear">Clear</button>'
    const ar=AREAS.find(a=>a.q.some(w=>words(w)===pq));if(ar&&list.length)res.insertAdjacentHTML('beforeend',` <a class="parea" href="places/${esc(ar.slug)}/">${esc(ar.name)}: when to go →</a>`);
    strip.innerHTML=list.map(p=>{const ar=Math.min(Math.max(p.ar||1.5,.6),1.8);
      return`<button type="button" data-id="${esc(p.id)}" style="aspect-ratio:${ar.toFixed(3)};background:${esc(p.sw||'#ccc')}" aria-label="Open ${esc(label(p))}"><img src="${esc(p.murl||p.turl)}" alt="${esc(label(p))}" loading="lazy" decoding="async"></button>`}).join('');
    strip.scrollLeft=0;
  }else strip.innerHTML='';
  dispatchEvent(new Event('atlas-filter'));
  if(how&&pq)window.track?.(how==='chip'?'place-'+pq.trim().replace(/ /g,'-'):'search');
}
{let t=0;$('pq').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>setPlace(e.target.value),180)})}
$('pq').addEventListener('change',e=>setPlace(e.target.value,'typed'));
$('pq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}if(e.key==='Escape')setPlace('')});
$('pchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;navigator.vibrate?.(8);
  setPlace(pq===words(b.dataset.w)?'':b.dataset.w,'chip')});
$('pres').addEventListener('click',e=>{if(e.target.id==='pclear'){setPlace('');$('pq').focus()}});
$('pstrip').addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(b)openLb(b.dataset.id,byTime().filter(hit))});
function drawGrid(){
  gl=gridList();shown=Math.min(Math.max(shown,PAGE),gl.length);$('order').textContent='Order: '+(ORD[order]||ORD.hue);
  const top=order==='fl'?Object.entries(gl.reduce((m,p)=>{const v=flOf(p);if(v)m[v]=(m[v]||0)+1;return m},{})).sort((x,y)=>y[1]-x[1])[0]:null;
  $('gcount').textContent=`${nf(gl.length)}${pub?' vertical':''} photo${gl.length===1?'':'s'}`+(top&&top[1]>1?` · most used ${top[0]} mm (${nf(top[1])})`:'')+(mood==='all'?'':' · '+(mood==='fav'?'Favourites':MOOD[mood].n))+(pq?' · '+pqRaw:'');
  $('grid').innerHTML=gl.length?gl.slice(0,shown).map(tileHtml).join(''):`<p class="empty">No${pub?' vertical':''} photos ${pq?'from '+esc(pqRaw)+(mood==='all'?'':' in this mood'):'in this mood'}.</p>`;moreBtn();shownOk();watchGrid();
}
function more(){if(shown>=gl.length)return;const n=pub?gl.length:PAGE;$('grid').insertAdjacentHTML('beforeend',gl.slice(shown,shown+n).map(tileHtml).join(''));shown=Math.min(shown+n,gl.length);moreBtn();shownOk();watchGrid()}
const gridIO=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const im=e.target;gridIO.unobserve(im);if(im.dataset.srcset)im.srcset=im.dataset.srcset;im.src=im.dataset.src}},{rootMargin:'250px 0px'});
function watchGrid(){for(const im of $('grid').querySelectorAll('img[data-src]:not([src])'))gridIO.observe(im)}
function moreBtn(){const left=gl.length-shown;$('more').hidden=left<=0;$('more').textContent=pub?`See all ${nf(gl.length)} photos`:`Show ${nf(Math.min(PAGE,left))} more · ${nf(left)} left`}
$('more').onclick=more;
/* the published page has more below the grid, so it grows only when asked (Show more) */
const ioMore=new IntersectionObserver(es=>{if(!pub&&es.some(e=>e.isIntersecting))more()},{rootMargin:'600px'});ioMore.observe($('more'));
$('grid').addEventListener('click',e=>{const b=e.target.closest('button');if(b){select(b.dataset.id);openLb(b.dataset.id,gl)}});
for(const k of['load','error'])$('grid').addEventListener(k,e=>{if(e.target.tagName==='IMG')e.target.classList.add('ok')},true);
const shownOk=()=>requestAnimationFrame(()=>{for(const im of $('grid').querySelectorAll('img:not(.ok)'))if(im.complete&&im.naturalWidth)im.classList.add('ok')});

/* ---------- full-screen photo ---------- */
const lb=$('lb');let lbL=[],lbX=null,lbSwiped=false;
/* the photo tapped grows into the full-screen view, and shrinks back into its tile on close (view transitions;
   browsers without them, and visitors who ask for less motion, get the plain open and close) */
const vtOK=!!document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
let tapImg=null,tapAt=0,lbBusy=false;
/* one transition at a time; a skipped one is not an error */
const lbMorph=fn=>{lbBusy=true;const t=document.startViewTransition(fn);t.ready.catch(()=>{});t.finished.finally(()=>{lbBusy=false});return t};
document.addEventListener('click',e=>{const el=e.target.closest?.('button,a,figure');const im=el&&!lb.contains(el)&&el.querySelector('img');if(im){tapImg=im;tapAt=Date.now()}},true);
const onScreen=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
function openLb(id,list){lbL=(list&&list.some(p=>p.id===id)?list:byTime()).map(p=>p.id);if(sel!==id)select(id);
  if(!lb.open){const from=vtOK&&!lbBusy&&!document.hidden&&Date.now()-tapAt<800&&tapImg?.isConnected&&onScreen(tapImg)?tapImg:null;
    if(from){const f=$('lbf');from.style.viewTransitionName='lbph';
      const t=lbMorph(()=>{from.style.viewTransitionName='';lb.showModal();drawLb();f.style.viewTransitionName='lbph'});
      t.finished.finally(()=>{f.style.viewTransitionName=''});tapImg=null;return}
    lb.showModal()}
  drawLb()}
{const shut=lb.close.bind(lb);
  lb.close=function(){if(!lb.open)return;
    if(lbBusy)return;
    const to=vtOK&&!document.hidden&&[...document.querySelectorAll(`[data-id="${CSS.escape(sel||'')}"] img`)].find(im=>!lb.contains(im)&&onScreen(im));
    if(!to)return shut();
    const f=$('lbf');f.style.viewTransitionName='lbph';
    const t=lbMorph(()=>{f.style.viewTransitionName='';shut();to.style.viewTransitionName='lbph'});
    t.finished.finally(()=>{to.style.viewTransitionName=''})};
  lb.addEventListener('cancel',e=>{e.preventDefault();lb.close()})}
/* after the photo on screen: the 800 px copies of its neighbours first (quick), then their full photos */
function lbAhead(id){const i=lbL.indexOf(id),ns=[1,-1].map(d=>photos.find(q=>q.id===lbL[i+d])).filter(n=>n&&!n.sample&&n.full);
  const load=u=>new Promise(ok=>{const im=new Image();im.onload=im.onerror=ok;im.src=u});
  (async()=>{for(const n of ns)if(n.murl)await load(n.murl);for(const n of ns){if(sel!==id)return;await load(n.full)}})()}
function lbStep(d){const i=lbL.indexOf(sel),id=lbL[i+d];if(i>=0&&id)select(id)}
function drawLb(){const p=cur();if(!p)return lb.close();const i=lbL.indexOf(p.id);
  const f=$('lbf'),im=$('lbimg');f.style.setProperty('--ar',String(p.ar||1.5));f.style.backgroundImage=(p.murl?`url("${p.murl}"),`:'')+`url("${p.turl||p.url}")`;
  /* the thumbnail and then the 800 px copy show at once underneath; the full photo fades in over them,
     and only once it has arrived do the next and previous photos start loading, so they never slow it down */
  if(im.dataset.id!==p.id){im.dataset.id=p.id;im.classList.remove('ok');im.removeAttribute('src');
    (p.sample?Promise.resolve(p.url):fullUrl(p)).then(u=>{if(sel!==p.id||!u||!lb.open)return;im.src=u;
      const next=()=>{if(im.dataset.id===p.id)lbAhead(p.id)};if(im.complete&&im.naturalWidth)next();else{im.addEventListener('load',next,{once:true});im.addEventListener('error',next,{once:true})}})}
  im.alt=label(p);
  const sp=$('lbstamp');if(p.time!=null&&!p.timeGuess){const d=new Date(p.time);sp.textContent="'"+String(d.getFullYear()).slice(2)+' '+(d.getMonth()+1)+' '+d.getDate();sp.hidden=false}else sp.hidden=true;
  $('lbn').textContent=i>=0?`${nf(i+1)} / ${nf(lbL.length)}`:'';
  $('lbt').textContent=p.lat!=null||p.sample||p.where?label(p):'Place unknown';
  const m=MOOD[p.mood],set=[p.f&&'f/'+(+p.f).toFixed(1).replace(/\.0$/,''),p.exp&&fmtExp(p.exp),p.iso&&'ISO '+p.iso,flOf(p)&&flOf(p)+' mm'].filter(Boolean).join(', ');
  $('lbm').innerHTML=[p.time!=null&&!p.timeGuess&&esc(fmtTime(p.time)),p.cam&&esc(p.cam),set&&esc(set),m&&`<span><span class="dot" style="background:${m.c}"></span>${esc(m.n)}</span>`].filter(Boolean).map(x=>x.startsWith('<span')?x:`<span>${x}</span>`).join('');
  const a=$('lbmap');a.hidden=p.lat==null;if(p.lat!=null)a.href=gmap(p);
  capUI(p,'lbcap','lbcapin');
  $('lbcopy').hidden=!pub||!(navigator.share||navigator.clipboard);if(navigator.share)$('lbcopy').textContent='Share';
  const fv=$('lbfav');fv.hidden=!!p.sample;fv.setAttribute('aria-pressed',String(!!p.fav));fv.textContent=p.fav?'★ Favourite':'☆ Favourite';
  $('lbp').disabled=i<=0;$('lbq').disabled=i<0||i>=lbL.length-1;
  try{history.replaceState(null,'','#photo-'+p.id)}catch(e){}
}
$('lbimg').addEventListener('load',e=>e.target.classList.add('ok'));
$('lbx').onclick=()=>lb.close();
$('lbp').onclick=()=>lbStep(-1);$('lbq').onclick=()=>lbStep(1);
$('lbfav').onclick=toggleFav;
$('vopen').onclick=()=>{if(sel)openLb(sel,byTime())};
lb.addEventListener('close',()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}});
$('lbcopy').onclick=async()=>{const b=$('lbcopy');const url=new URL('p/'+sel+'/',location.href).href;window.track?.('share-photo');if(navigator.share){try{await navigator.share({title:$('lbt').textContent+' · Lim Kar Hong',url})}catch(e){}return}try{await navigator.clipboard.writeText(url);b.textContent='Link copied'}catch(e){b.textContent='Copy failed'}setTimeout(()=>{b.textContent='Copy link'},2000)};
/* swipe sideways for the next photo; tap the dark mat to close */
$('lbs').addEventListener('pointerdown',e=>{lbX={x:e.clientX,y:e.clientY};lbSwiped=false});
$('lbs').addEventListener('pointerup',e=>{if(!lbX)return;const dx=e.clientX-lbX.x,dy=e.clientY-lbX.y;lbX=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){lbSwiped=true;lbStep(dx<0?1:-1)}else if(dy>90&&dy>Math.abs(dx)*1.5&&e.pointerType!=='mouse'){lbSwiped=true;lb.close()}});
$('lbs').addEventListener('pointercancel',()=>{lbX=null});
lb.addEventListener('click',e=>{if(lbSwiped){lbSwiped=false;return}if(e.target===lb||e.target===$('lbs'))lb.close()});
/* a link ending in #photo-ID opens that photo */
function fromHash(){const m=/^#photo-([a-z0-9_-]+)$/i.exec(location.hash);if(m&&photos.some(p=>p.id===m[1]))openLb(m[1],byTime());
  /* #place-Tokyo (from a place page's map): search that place and show the map */
  const pl=/^#place-([\w%-]+)$/.exec(location.hash);
  if(pl){const w=decodeURIComponent(pl[1]).replace(/-/g,' ');setPlace(w);$('atlas').scrollIntoView({behavior:'instant'});history.replaceState(history.state,'',location.pathname+location.search)}}
addEventListener('hashchange',fromHash);
$('order').onclick=()=>{const k=Object.keys(ORD);order=k[(k.indexOf(order)+1)%k.length];try{st?.setItem('jpa-order',order)}catch(e){}shown=0;drawGrid()};
addEventListener('claude:export',e=>e.detail.setRows('#grid',byTime().map(p=>({Photo:p.sample?p.title+' (sample)':p.name,Place:pname(p),Taken:p.time!=null?fmtTime(p.time):'',Mood:MOOD[p.mood].n,'Main colour':p.sw,Camera:p.cam||'',Latitude:p.lat??'',Longitude:p.lon??''}))));

/* ---------- duplicate review ---------- */
let groups=[],dupArm=0;
function findGroups(){
  const ps=photos.filter(p=>!p.sample&&p.dh),par=ps.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)if(isLike(ps[i],ps[j]))par[f(i)]=f(j);
  const m=new Map();ps.forEach((p,i)=>{const r=f(i);if(!m.has(r))m.set(r,[]);m.get(r).push(p)});
  groups=[...m.values()].filter(g=>g.length>1).map(g=>g.sort(rank));
  const extra=groups.reduce((n,g)=>n+g.length-1,0);
  $('dups').hidden=!groups.length;$('dups').textContent=`Duplicates: ${nf(extra)}`;
  if(!groups.length)$('dpanel').hidden=true;else if(!$('dpanel').hidden)drawDups();
}
/* best copy first: has GPS, has a real date, larger file */
const rank=(a,b)=>(b.lat!=null)-(a.lat!=null)||(!b.timeGuess)-(!a.timeGuess)||(b.size||0)-(a.size||0);
function drawDups(){
  const extra=groups.reduce((n,g)=>n+g.length-1,0);
  $('dpanel').innerHTML=`<div class="dtop"><p>${nf(groups.length)} group${groups.length===1?'':'s'} of lookalike photos (same picture, or near-identical shots a few minutes apart). The suggested keeper has GPS and the original date where possible.</p><button type="button" id="dkeepall">${dupArm?'Tap again to remove '+nf(extra):'Keep suggested, remove '+nf(extra)}</button></div>`+
   groups.slice(0,40).map((g,gi)=>`<div class="dg">${g.map((p,i)=>`<figure><img src="${esc(p.turl)}" alt="" loading="lazy"><figcaption>${i===0?'<b>Suggested</b> · ':''}${esc(p.name)}<br>${p.time!=null?esc(fmtTime(p.time)):''}${p.lat!=null?'':' · no GPS'}</figcaption><button type="button" data-g="${gi}" data-i="${i}">Keep only this</button></figure>`).join('')}</div>`).join('')+
   (groups.length>40?`<p class="note">Showing 40 of ${nf(groups.length)} groups. Resolve these and the rest will appear.</p>`:'');
}
$('dups').onclick=()=>{const d=$('dpanel');d.hidden=!d.hidden;if(!d.hidden){drawDups();d.scrollIntoView({block:'nearest'})}};
$('dpanel').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='dkeepall'){if(!dupArm){dupArm=1;drawDups();setTimeout(()=>{if(dupArm){dupArm=0;drawDups()}},4000);return}
    dupArm=0;const ids=groups.flatMap(g=>g.slice(1).map(p=>p.id));await removeIds(ids);setStatus(`Removed ${nf(ids.length)} duplicate${ids.length===1?'':'s'}`);return}
  const g=groups[+b.dataset.g],keep=g?.[+b.dataset.i];if(!keep)return;const ids=g.filter(p=>p!==keep).map(p=>p.id);
  await removeIds(ids);setStatus(`Kept ${keep.name}, removed ${nf(ids.length)}`)});

/* ---------- favourites + publishing ---------- */
function favUI(){if(pub)return;const n=photos.filter(p=>p.fav&&!p.sample).length;$('exp').hidden=!n;$('exp').textContent=`Publish ${nf(n)} favourite${n===1?'':'s'}`;
  $('xcount').textContent=`${nf(n)} favourite${n===1?'':'s'} ready to publish`}
function toggleFav(){const p=cur();if(!p||p.sample)return;p.fav=!p.fav;save(p);
  const b=$('grid').querySelector(`[data-id="${CSS.escape(p.id)}"]`);if(b){b.querySelector('.star')?.remove();if(p.fav)b.insertAdjacentHTML('beforeend','<b class="star" aria-hidden="true">★</b>')}
  showViewer();drawChips();favUI();chLater();if(mood==='fav'){drawGrid();drawPins();drawWheel();markSel()}}
$('fav').onclick=toggleFav;
/* captions: a line in the photographer's own words, saved with the photo */
function capUI(p,tid,iid){const t=$(tid),i=$(iid);t.textContent=p.cap||'';t.hidden=!pub||!p.cap;
  i.hidden=!!pub||!!p.sample;if(document.activeElement!==i)i.value=p.cap||''}
let capT=0;
for(const id of['vcap','lbcapin'])$(id).addEventListener('input',e=>{if(!e.isTrusted)return;const p=cur();if(!p||p.sample)return;
  p.cap=e.target.value.trim()||undefined;if(!p.cap)delete p.cap;const o=id==='vcap'?'lbcapin':'vcap';$(o).value=e.target.value;
  clearTimeout(capT);capT=setTimeout(()=>{save(p);drawChapters()},500)});

/* ---------- chapters ---------- */
const CITIES=PLACES.filter(q=>!q[3]);
function cityOf(p){let b=null,bd=1e9;for(const q of CITIES){const d=km(p.lat,p.lon,q[1],q[2]);if(d<bd){bd=d;b=q}}return bd<150?b[0]:'Off the beaten map'}
const DAY=864e5;
const gmap=p=>'https://www.google.com/maps/search/?api=1&query='+(p.approx?encodeURIComponent(p.where):p.lat.toFixed(5)+','+p.lon.toFixed(5));
function chapters(list){
  const ps=list.filter(p=>p.lat!=null&&!p.approx).sort((a,b)=>(a.time??9e15)-(b.time??9e15)),runs=[];
  for(const p of ps){const c=cityOf(p),r=runs[runs.length-1];
    if(r&&r.city===c&&(p.time==null||r.end==null||p.time-r.end<3*DAY)){r.ps.push(p);if(p.time!=null)r.end=p.time}
    else runs.push({city:c,ps:[p],start:p.time,end:p.time})}
  /* a stop of one or two photos joins the stay it sits next to */
  for(let i=0;i<runs.length;i++){const r=runs[i];if(r.ps.length>2||runs.length===1)continue;
    const pv=runs[i-1],nx=runs[i+1],near=(a,b)=>a!=null&&b!=null&&Math.abs(b-a)<1.5*DAY;
    if(pv&&near(pv.end,r.start)){pv.ps.push(...r.ps);pv.end=r.end??pv.end;runs.splice(i--,1)}
    else if(nx&&near(r.end,nx.start)){nx.ps.unshift(...r.ps);nx.start=r.start??nx.start;runs.splice(i--,1)}}
  const seen={};
  return runs.map(r=>{const n=seen[r.city]=(seen[r.city]||0)+1,ts=r.ps.map(p=>p.time).filter(t=>t!=null);
    const cs=[...new Set(r.ps.map(cityOf))],nm=cs.length>2?cs.slice(0,2).join(', ')+' and more':cs.join(' and ');
    return{...r,title:n>1&&cs.length===1&&!pub?r.city+', again':nm,days:new Set(ts.map(dkey)).size,key:r.city+'|'+(ts.length?dkey(ts[0]):'undated'),d0:ts.length?dkey(ts[0]):null,d1:ts.length?dkey(ts[ts.length-1]):null}})
}
const ledDate=(t,yr)=>{const d=new Date(t);return(yr?"'"+String(d.getFullYear()).slice(2)+' ':'')+(d.getMonth()+1)+' '+d.getDate()};
function chStamp(c){const ts=c.ps.map(p=>p.time).filter(t=>t!=null);if(!ts.length)return'';const a=ts[0],b=ts[ts.length-1];
  if(c.d0===c.d1)return ledDate(a,1);const sy=new Date(a).getFullYear()===new Date(b).getFullYear();return ledDate(a,1)+' – '+ledDate(b,!sy)}
let notes={};try{notes=JSON.parse(st?.getItem('jpa-notes')||'{}')||{}}catch(e){notes={}}
/* a chapter keeps its note even when its first photo changes, as long as the place and dates still match */
function noteKey(c){if(notes[c.key]!=null)return c.key;if(!c.d0)return c.key;
  return Object.keys(notes).find(k=>{const [city,d]=k.split('|');return city===c.city&&d>=c.d0&&d<=c.d1})||c.key}
const leadOf=c=>c.ps.find(p=>p.id===c.leadId)||c.ps.find(p=>p.id===coverId)||c.ps.find(p=>p.cap&&(p.ar||1.5)>=1.2)||c.ps.filter(p=>(p.ar||1.5)>=1.2).sort((a,b)=>b.c-a.c)[0]||c.ps[0];
let chs=[],chShown=0,chNames={};let CHPAGE=8;
const chSrc=()=>pub?photos:photos.some(p=>p.fav&&!p.sample)?photos.filter(p=>p.fav&&!p.sample):photos.every(p=>p.sample)?photos:[];
function imgTag(p,big){const s=p.sample?p.url:big&&p.full?p.full:p.turl;
  const ss=p.murl?(big&&p.full?` srcset="${esc(p.murl)} 800w, ${esc(p.full)} 1600w" sizes="(min-width:861px) 600px, 60vw"`:` srcset="${esc(p.turl)} 400w, ${esc(p.murl)} 800w" sizes="(max-width:600px) 33vw, 200px"`):'';
  /* published: the address waits in data-src until the chapters are near (chLoad), so they never hold up the photos above them */
  if(pub)return`<img data-src="${esc(s)}"${ss.replace(' srcset=',' data-srcset=')} alt="${esc(label(p))}" decoding="async">`;
  return`<img src="${esc(big&&!pub&&!p.sample?p.turl:s)}"${ss} alt="${esc(label(p))}" loading="lazy" decoding="async"${big&&!pub&&!p.sample?` data-full="${esc(p.id)}"`:''}>`}
let chNear=false;
function chLoad(){if(!chNear)return;for(const im of $('chlist').querySelectorAll('img[data-src]')){if(im.dataset.srcset)im.srcset=im.dataset.srcset;im.src=im.dataset.src;im.removeAttribute('data-src')}}
new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){chNear=true;chLoad()}},{rootMargin:'900px 0px'}).observe($('chapters'));
/* spot card: when, settings, a tip and where it was taken, for anyone who wants the same shot */
const JST=t=>new Date(t+9*3600e3);
function spotHtml(c,p){if(!p||(!c.tip&&!Number.isFinite(p.time)))return'';
  const rows=[];
  if(Number.isFinite(p.time)&&!p.timeGuess){const d=JST(p.time),h=d.getUTCHours(),m=d.getUTCMinutes(),day=d.getUTCDate();
    const part=day<=10?'early':day<=20?'mid':'late',mon=['January','February','March','April','May','June','July','August','September','October','November','December'][d.getUTCMonth()];
    rows.push(['When',`${(h%12)||12}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}, ${part} ${mon}`])}
  const set=[p.fl35||p.fl?Math.round(p.fl35||p.fl)+' mm':'',p.f?'f/'+(+p.f).toFixed(1).replace(/\.0$/,''):'',p.exp?fmtExp(p.exp):'',p.iso?'ISO '+p.iso:''].filter(Boolean).join(', ');
  if(set)rows.push(['Settings',set]);
  return`<div class="spot">${rows.map(([k,v])=>`<p><span>${k}</span>${esc(v)}</p>`).join('')}`+
    (c.tip?`<p class="tip">${esc(c.tip)}</p>`:'')+
    (p.lat!=null?`<a class="spotmap" href="${esc(gmap(p))}" target="_blank" rel="noopener">${p.approx?'Find it on Google Maps':'Where I stood, on Google Maps'}</a>`:'')+`</div>`}
/* published: where, and the month in Japan */
function spotWhen(c,p){const t=p?.time;return esc([c.place||c.title,Number.isFinite(t)?JST(t).toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}):''].filter(Boolean).join(', '))}
function chHtml(c,i){const lead=leadOf(c),rest=c.ps.filter(p=>p!==lead).slice(0,6),k=noteKey(c),note=notes[k]||'',ar=Math.min(Math.max(lead.ar||1.5,.8),2.2);
  const n=c.ps.length,meta=c.place?c.place+(n>1?`, ${nf(n)} photos`:''):`${nf(n)} photo${n===1?'':'s'}`+(c.days>1?` over ${nf(c.days)} days`:'');
  return`<article class="ch${ar<1.05?' port':''}" data-c="${i}"><div class="cht">${!pub&&chStamp(c)?`<span class="chs" aria-hidden="true">${esc(chStamp(c))}</span>`:''}<h3>${esc(c.title)}</h3><p class="chm">${pub?spotWhen(c,lead):meta}</p>`+
   (pub?(note?`<p class="chn">${esc(note)}</p>`:'')+spotHtml(c,lead):`<textarea class="chn" id="chn-${i}" data-k="${esc(k)}" rows="3" maxlength="600" aria-label="A few words about ${esc(c.title)}" placeholder="A few words about ${esc(c.title)} (optional)">${esc(note)}</textarea>`)+
   `</div><div><figure><button type="button" class="chlead" data-id="${esc(lead.id)}" style="aspect-ratio:${ar.toFixed(3)};--ar:${ar.toFixed(3)};background-color:${esc(lead.sw)}" aria-label="Open ${esc(label(lead))}">${imgTag(lead,1)}</button>`+
   (lead.cap?`<figcaption>${esc(lead.cap)}</figcaption>`:'')+`</figure>`+
   (rest.length?`<div class="chr">${rest.map(p=>{const a=Math.min(Math.max(p.ar||1.5,.6),2);return`<button type="button" data-id="${esc(p.id)}" style="flex:${a.toFixed(3)} 1 calc(var(--rh) * ${a.toFixed(3)});aspect-ratio:${a.toFixed(3)};background:${esc(p.sw)}" aria-label="Open ${esc(label(p))}">${imgTag(p)}</button>`}).join('')}</div>`:'')+
   (n>rest.length+1?`<button type="button" class="chall" data-all="${i}">See all ${nf(n)} photos</button>`:'')+`</div></article>`}
let leadUrls=[];
const ioLead=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;ioLead.unobserve(e.target);const im=e.target,p=photos.find(q=>q.id===im.dataset.full);
  if(p)getFull(p.id).then(r=>{if(r?.blob&&im.isConnected){const u=URL.createObjectURL(r.blob);leadUrls.push(u);im.src=u}})}},{rootMargin:'400px'});
function drawChapters(){
  const src=chSrc();chs=chapters(src);for(const c of chs){const id=c.ps.map(p=>p.id).find(id=>chNames[id]&&(typeof chNames[id]==='string'||chNames[id].name));if(id){const v=chNames[id];c.place=c.title;c.title=typeof v==='string'?v:v.name;c.tip=typeof v==='string'?'':v.tip||'';c.leadId=id}}const sec=$('chapters');sec.hidden=!chs.length&&(!!pub||photos.every(p=>p.sample));
  for(const u of leadUrls)URL.revokeObjectURL(u);leadUrls=[];
  const sample=photos.length&&photos.every(p=>p.sample);
  $('chl').textContent=pub?`In the order I travelled. Press and hold a photo to see it bigger.`
    :sample?'Sample chapters. Add your photos and star your favourites to build the chapters of your own trip.'
    :!chs.length?'Star your favourite photos and they’ll be grouped here by place, in the order you travelled.'
    :'Your favourites, grouped by place in the order you travelled. This is how visitors will see your trip. Add a few words to any chapter, and captions to photos above.';
  chShown=Math.min(Math.max(chShown,CHPAGE),chs.length);
  $('chlist').innerHTML=chs.slice(0,chShown).map(chHtml).join('');
  for(const im of $('chlist').querySelectorAll('img[data-full]'))ioLead.observe(im);
  $('chmore').hidden=chShown>=chs.length;$('chmore').textContent=`Show ${nf(Math.min(CHPAGE,chs.length-chShown))} more chapters`;chLoad()}
$('chmore').onclick=()=>{chShown+=CHPAGE;drawChapters()};
$('chlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.closest('.ch'),c=chs[+a?.dataset.c];if(!c)return;
  const id=b.dataset.id||c.ps[0].id;openLb(id,c.ps)});
$('chlist').addEventListener('input',e=>{const t=e.target;if(!e.isTrusted||!t.matches('textarea.chn'))return;
  const v=t.value.trim();if(v)notes[t.dataset.k]=v;else delete notes[t.dataset.k];try{st?.setItem('jpa-notes',JSON.stringify(notes))}catch(e){}});
let chRaf=0;const chLater=()=>{if(!chRaf)chRaf=requestAnimationFrame(()=>{chRaf=0;drawChapters()})};
/* the cover photo: chosen in the atlas, shown full-bleed at the top of the page */
let coverId=null;try{coverId=st?.getItem('jpa-cover')||null}catch(e){}
function coverPick(){const c=photos.find(p=>p.id===coverId);if(c)return c;
  if(!pub)return null;const l=byTime();return l.find(p=>(p.ar||1.5)>=1.3)||l[0]||null}
let coverShown=null;
async function drawCover(){if($('hero')){document.body.classList.remove('cov');return}const c=coverPick();document.body.classList.toggle('cov',!!c);document.body.classList.toggle('kj',/^Scenery of Japan\b/.test($('ttl').textContent.trim()));const im=$('cover');
  if(!c){coverShown=null;im.removeAttribute('src');return}
  $('ccap').textContent=[label(c),c.time!=null&&!c.timeGuess?new Date(c.time).toLocaleDateString(undefined,{month:'long',year:'numeric'}):''].filter(Boolean).join(', ');
  if(coverShown===c.id)return;coverShown=c.id;im.classList.remove('ok');const u=c.sample?c.url:await fullUrl(c);if(coverShown===c.id&&u)im.src=u}
$('cover').addEventListener('load',e=>e.target.classList.add('ok'));
$('setcover').onclick=()=>{const p=cur();if(!p||p.sample)return;coverId=coverId===p.id?null:p.id;
  if(coverId&&!p.fav)toggleFav();try{coverId?st?.setItem('jpa-cover',coverId):st?.removeItem('jpa-cover')}catch(e){}coverUI();drawCover();chLater()};
function coverUI(){const p=cur(),on=!!p&&p.id===coverId,b=$('setcover');b.hidden=!p||!!p.sample;b.setAttribute('aria-pressed',String(on));b.textContent=on?'Cover photo':'Use as cover';
  const c=photos.find(q=>q.id===coverId&&q.fav);$('xcover').textContent=c?`Cover photo: ${label(c)}.`:'No cover chosen yet: the first wide favourite will be used. Pick one with Use as cover.'}
try{$('xt').value=st?.getItem('jpa-title')||$('xt').value;$('xi').value=st?.getItem('jpa-intro')??$('xi').value}catch(e){}
$('xt').addEventListener('input',()=>{try{st?.setItem('jpa-title',$('xt').value)}catch(e){}});
$('xi').addEventListener('input',()=>{try{st?.setItem('jpa-intro',$('xi').value)}catch(e){}});
$('exp').onclick=()=>{$('xpanel').hidden=!$('xpanel').hidden;if(!$('xpanel').hidden)$('xpanel').scrollIntoView({block:'nearest'})};
$('xclose').onclick=()=>{$('xpanel').hidden=true};
const loadZip=()=>window.JSZip?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
const KEEP=['cap','id','where','lat','lon','time','timeGuess','cam','lens','f','exp','iso','fl','fl35','ar','h','l','c','spark','pal','sw','mood'];
let exporting=false;
$('xgo').onclick=async()=>{
  if(exporting)return;const msg=t=>{$('xmsg').textContent=t};
  const dl=await window.claude?.use?.('downloads');if(!dl)return msg('Export works in the atlas on claude.ai, where your photos are stored.');
  const favs=byTime().filter(p=>p.fav&&!p.sample);if(!favs.length)return msg('Star some photos first.');
  const cov=favs.find(p=>p.id===coverId)||favs.find(p=>(p.ar||1.5)>=1.3)||favs[0];
  exporting=true;$('xgo').disabled=true;
  try{
    await loadZip();const zip=new JSZip(),g=zip.folder('gallery'),out=[];
    for(let i=0;i<favs.length;i++){const p=favs[i];msg(`Preparing ${nf(i+1)} of ${nf(favs.length)}…`);
      let full=(await getFull(p.id))?.blob;
      let mid=null;
      if(full){const b=await createImageBitmap(full);full=await blobOf(toCanvas(b,1600),.85);mid=await blobOf(toCanvas(b,800),.8);
        if(p.id===cov.id){const oc=document.createElement('canvas');oc.width=1200;oc.height=630;const k=Math.max(1200/b.width,630/b.height),w=b.width*k,h=b.height*k;
          oc.getContext('2d').drawImage(b,(1200-w)/2,(630-h)*.45,w,h);g.file('cover.jpg',await blobOf(oc,.85))}
        b.close?.()}
      g.file(`full/${p.id}.jpg`,full||p.thumb);if(mid)g.file(`mid/${p.id}.jpg`,mid);g.file(`thumb/${p.id}.jpg`,p.thumb);
      const o={};for(const k of KEEP)if(p[k]!=null&&p[k]!=='')o[k]=p[k];o.place=pname(p);out.push(o)}
    g.file('photos.json',JSON.stringify({title:$('xt').value.trim()||'Scenery of Japan',intro:$('xi').value.trim(),exported:Date.now(),cover:cov.id,sizes:['thumb','mid','full'],notes:Object.fromEntries(chapters(favs).map(c=>[c.key,notes[noteKey(c)]]).filter(x=>x[1])),photos:out}));
    msg('Packing the zip…');const blob=await zip.generateAsync({type:'blob',compression:'STORE'});
    msg(`Zip ready (${(blob.size/1e6).toFixed(0)} MB). Confirm the download…`);
    await dl.save({filename:'japan-atlas-gallery.zip',data:blob});
    msg(`Saved japan-atlas-gallery.zip (${(blob.size/1e6).toFixed(0)} MB, ${nf(favs.length)} photos). Now upload it in your chat with Claude.`);
  }catch(e){msg(e?.code==='declined'?'Download cancelled. Press Export zip to try again.':e?.code==='rate_limited'?'A download prompt is already open. Wait a moment, then try again.':'The export didn\u2019t work: '+(e?.message||e))}
  finally{exporting=false;$('xgo').disabled=false}
};
function refresh(refit){
  tl=null;
  if(mood!=='all'&&!photos.some(inF))mood='all';
  favUI();
  if(!cur())sel=byTime()[0]?.id||null;
  $('clear').hidden=!photos.some(p=>!p.sample);
  drawCover();coverUI();drawChapters();
  buildDays();drawChips();drawGrid();drawWheel();markSel();showViewer();if(!busy)findGroups();if(refit)fit();else drawPins();
}

/* ---------- start ---------- */
function loadSamples(){
  photos=SAMPLES.map(([title,lat,lon,t,sc],i)=>{const c=paint(sc,i*97+13),a=analyze(c),u=c.toDataURL('image/jpeg',.85);
    return{id:'s'+i,sample:1,title,lat,lon,time:new Date(t).getTime(),ar:1.5,url:u,turl:u,...a}});
  sel=photos[0].id;
}
/* photos saved by the earlier version kept the big image in the main record: split it into thumbnail + full */
async function upgrade(p){
  try{const bmp=await createImageBitmap(p.blob),c=toCanvas(bmp,400);bmp.close?.();
    p.ar=p.ar||c.width/c.height;p.dh=dhash(c);p.thumb=await blobOf(c,.8);const full=p.blob;delete p.blob;await save(p,full)}catch(e){}
}
(async()=>{
  /* published site: a gallery folder next to this page holds the photos everyone sees */
  try{const r=await fetch('gallery/photos.json',{cache:'no-cache'});if(r.ok)pub=await r.json()}catch(e){}
  if(pub&&Array.isArray(pub.photos)){
    document.body.classList.add('pub');
    if(pub.title&&pub.title.trim()!=='Scenery of Japan'){$('ttl').textContent=pub.title;document.title=pub.title}
    $('intro').textContent=pub.intro||'';
    const mids=Array.isArray(pub.sizes)&&pub.sizes.includes('mid');
    const ext=pub.avif===true&&await window.avifOk.catch(()=>false)?'.avif':'.jpg';  /* tools/avif.py makes the copies and sets pub.avif; thumbnails stay JPEG */
    photos=pub.photos.filter(p=>/^[a-z0-9]+$/i.test(p.id)&&Number.isFinite(p.h)).map(p=>({...p,fav:false,turl:'gallery/thumb/'+p.id+'.jpg',murl:mids?'gallery/mid/'+p.id+ext:null,full:'gallery/full/'+p.id+ext}));
    if(typeof pub.cover==='string')coverId=pub.cover;
    {const placed=photos.filter(p=>p.lat!=null).sort((a,b)=>(a.time??9e15)-(b.time??9e15)),fuji=placed.filter(p=>/fujifilm/i.test(p.cam||''));const c=fuji.find(p=>p.id===coverId)||fuji[0]||placed.find(p=>p.id===coverId)||placed[0];if(c)sel=c.id}
    notes=pub.notes&&typeof pub.notes==='object'?pub.notes:{};
    $('atlas').after($('chapters'));CHPAGE=matchMedia('(max-width:640px)').matches?99:4;PAGE=matchMedia('(max-width:860px)').matches?9:18;
    try{const r=await fetch('chapters.json',{cache:'no-cache'});if(r.ok)chNames=await r.json()}catch(e){}
    try{const r=await fetch('places.json',{cache:'no-cache'});if(r.ok){const pl=await r.json(),chk=new Set(pl._check||[]),pins=pl._pins||{};
      for(const p of photos)if(!p.where&&typeof pl[p.id]==='string'){p.where=pl[p.id];p._pl=null;
        /* no GPS: pin it at the landmark it shows, marked as approximate */
        const c=pins[p.where];if(p.lat==null&&!chk.has(p.id)&&Array.isArray(c)&&c.length===2){p.lat=+c[0];p.lon=+c[1];p.approx=true}}}}catch(e){}
    $('atlas').querySelector('.mapsec').after($('status'));$('psearch').hidden=false;drawPsearch();
    const places=new Set(photos.map(label).filter(n=>n!=='Unplaced photo')).size,ts=photos.map(p=>p.time).filter(Number.isFinite);
    const range=ts.length?[Math.min(...ts),Math.max(...ts)].map(t=>new Date(t).toLocaleDateString(undefined,{month:'short',year:'numeric'})):[];
    setStatus(`${nf(photos.length)} photo${photos.length===1?'':'s'}`+(places?` from ${nf(places)} place${places===1?'':'s'}`:'')+(range.length?', '+(range[0]===range[1]?range[0]:range.join(' to ')):''));
    $('foot').closest('footer').classList.add('endfoot');
    $('foot').innerHTML='<span class="fmap">© '+new Date().getFullYear()+' Lim Kar Hong. Base map: Natural Earth.</span>';
    refresh(true);fromHash();
    window.atlasData={photos,openLb,MOOD,esc,nf,label,hit,gmap,selId:()=>sel};dispatchEvent(new Event('atlas-ready'));return;
  }else pub=null;
  const saved=await tx(['photos'],'readonly',s=>s.getAll())||[];
  if(saved.length){
    const old=saved.filter(p=>p.blob);
    for(let i=0;i<old.length;i++){setStatus(`Updating saved photos ${i+1} of ${old.length}`);await upgrade(old[i])}
    photos=saved.map(p=>({...p,turl:URL.createObjectURL(p.thumb||p.blob)}));
    setStatus(`${nf(saved.length)} of your photos, kept on this device`)}
  else{loadSamples();setStatus('Showing 12 sample scenes. Add your own photos to replace them.')}
  refresh(true);fromHash();
})();
}
}
