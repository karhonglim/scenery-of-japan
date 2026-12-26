const {chromium,devices}=require('playwright');
const U=''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+'?v='+Date.now();
const res=[];const ok=(name,cond,info='')=>{res.push((cond?'PASS ':'FAIL ')+name+(info?'  ['+info+']':''))};
(async()=>{const b=await chromium.launch();
const open=async(opts,init=true)=>{const ctx=await b.newContext(opts);await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/,r=>r.abort());const p=await ctx.newPage();p.errs=[];p.bad=[];
 p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/jsdelivr|ERR_TUNNEL|net::ERR/.test(m.text()))p.errs.push(m.text())});
 p.on('response',r=>{if(r.status()>=400&&!/jsdelivr/.test(r.url()))p.bad.push(r.status()+' '+r.url())});
 if(init)await p.addInitScript(()=>{localStorage.setItem('seen-hint','1');navigator.vibrate=()=>true});
 await p.goto(U,{waitUntil:'domcontentloaded'}).catch(()=>{});
 // where it opens, noted at once: each photo is up for only 2 seconds
 p.first=await p.evaluate(()=>{const y=document.getElementById('year'),s=y&&window.__pnl.S()[Math.round(y.scrollLeft/y.clientWidth)];return s?{season:s.dataset.season,cap:s.querySelector('.cap')?.textContent}:{}}).catch(()=>({}));
 await p.waitForLoadState('networkidle').catch(()=>{});await p.waitForTimeout(1500);return p};
const idx=p=>p.evaluate(()=>{const y=document.getElementById('year');return Math.round(y.scrollLeft/y.clientWidth)});
const cap=p=>p.evaluate(()=>{const y=document.getElementById('year'),s=window.__pnl.S()[Math.round(y.scrollLeft/y.clientWidth)];return s.classList.contains('end')?'END':s.querySelector('.cap').textContent});

const foot=async n=>{await p.evaluate(()=>scrollTo({top:1e7,behavior:'instant'}));await p.waitForTimeout(800);ok(n+': footer Follow not hidden behind tab bar',await p.evaluate(()=>{const f=document.querySelector('#end .pg-follow, .ffollow').getBoundingClientRect(),b=document.getElementById('bar').getBoundingClientRect();return f.height>0&&(b.top<50||f.bottom<=b.top)}))};
// ---------- iPhone ----------
let p=await open({...devices['iPhone 13']});
ok('phone: hero and tab bar fill the screen',await p.evaluate(()=>document.getElementById('hero').offsetHeight+document.getElementById('bar').offsetHeight===innerHeight),await p.evaluate(()=>document.getElementById('hero').offsetHeight+' vs '+innerHeight));
ok('phone: opens on current season (winter)',p.first.season==='winter',p.first.season);
const c0=await cap(p);await p.waitForTimeout(5000);const c1=await cap(p);ok('phone: auto-advances within ~4s',c0!==c1,c0+' -> '+c1);
const menu=async()=>{if(!await p.evaluate(()=>document.getElementById('hero').classList.contains('open'))){await p.tap('#year',{position:{x:120,y:330}});await p.waitForTimeout(800)}};   // a tap on the photo opens the menu
const turn=async d=>{await p.evaluate(d=>{const y=document.getElementById('year');y.scrollBy({left:d*y.clientWidth,behavior:'instant'})},d);await p.waitForTimeout(700)};
await menu();ok('phone: tap opens the menu',await p.evaluate(()=>getComputedStyle(document.querySelector('#hero .acts')).opacity)==='1');
await p.tap('.play');await p.tap('#year',{position:{x:120,y:330}});await p.waitForTimeout(700);const pc=await cap(p);await p.waitForTimeout(5000);ok('phone: pause holds',pc===await cap(p),pc);
let i=await idx(p);
i=await idx(p);await p.tap('#year',{position:{x:200,y:350}});await p.waitForTimeout(110);await p.tap('#year',{position:{x:200,y:350}});await p.waitForTimeout(200);
ok('phone: double-tap shows heart',await p.evaluate(()=>document.querySelectorAll('#hero .heart').length)===1);
ok('phone: first like shows toast',await p.evaluate(()=>document.getElementById('toast').classList.contains('show')));
await p.waitForTimeout(900);ok('phone: double-tap does not move photo',await idx(p)===i);
ok('phone: heart removed after',await p.evaluate(()=>document.querySelectorAll('#hero .heart').length)===0);
await menu();await p.tap('.seasons a[data-season="summer"]');await p.waitForTimeout(1000);ok('phone: season tab jumps',await cap(p)==='Hydrangeas at Tsurugaoka Hachiman-gu, Kamakura',await cap(p));
// share fallback (no navigator.share in headless): copies link
await p.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(U).origin});
await menu();await p.tap('#hero .share');await p.waitForTimeout(400);ok('phone: share fallback copies link',await p.evaluate(()=>document.getElementById('toast').textContent)==='Link copied',await p.evaluate(()=>document.getElementById('toast').textContent));
ok('phone: share tap did not move photo',await cap(p)==='Hydrangeas at Tsurugaoka Hachiman-gu, Kamakura');
// end card
await menu();await p.tap('.seasons a[data-season="winter"]');await p.waitForTimeout(1200);for(let k=0;k<4;k++)await turn(1);
ok('phone: end card reached',await cap(p)==='END');
ok('phone: end card has no menu, but Follow and its photo',await p.evaluate(()=>{const o=s=>getComputedStyle(document.querySelector('#hero '+s)).opacity,i=document.querySelector('.slide.end img');return o('.acts')==='0'&&o('.follow')==='1'&&i.naturalWidth>0}));
{const e=await p.evaluate(()=>{const a=document.querySelector('.end-when a');return a.textContent+' '+a.getAttribute('href')});ok('phone: end card says how long until the next season',/ (in about \d+ days|any day now) seasons\/\w+\/#\w+$/.test(e.replace(', any',' any')),e)}
await p.tap('.again');await p.waitForTimeout(1000);ok('phone: again goes back to the first photo',await cap(p)===p.first.cap,await cap(p));
// overlap check top controls
const ov=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();const rg=document.createRange();rg.selectNodeContents(document.querySelector('#hero .name'));const a=rg.getBoundingClientRect(),m=r('#hero .spine'),s=r('#hero .share'),pl=r('#hero .play');return a.right<m.left&&a.bottom<s.top&&s.right<=pl.left});ok('phone: name/share/play do not overlap',ov);
// broken slideshow images
ok('phone: tab bar on the cover, none marked, Follow left to the cover',await p.evaluate(()=>getComputedStyle(document.getElementById('bar')).visibility==='visible'&&!document.querySelector('.bar-links a[aria-current]')&&getComputedStyle(document.querySelector('.bar-follow')).visibility==='hidden'));
await p.evaluate(()=>scrollTo(0,document.getElementById('atlas').offsetTop+50));await p.waitForTimeout(900);
ok('phone: tab bar has Follow below the cover',await p.evaluate(()=>getComputedStyle(document.querySelector('.bar-follow')).visibility)==='visible');
ok('phone: Map tab marked',await p.evaluate(()=>document.querySelector('.bar-links a[aria-current]')?.textContent)==='Map');
ok('phone: slideshow paused while away',await (async()=>{const a=await cap(p);await p.waitForTimeout(2500);return a===await cap(p)})());
ok('phone: map has a print per area, all loaded',await p.evaluate(()=>{const i=[...document.querySelectorAll('.pm-print img')];return i.length>=4&&i.every(x=>x.naturalWidth>0)}));
ok('phone: photo shown has a place',!/Unplaced/.test(await p.evaluate(()=>document.getElementById('viewer')?.innerText||'')),await p.evaluate(()=>(document.getElementById('viewer')?.innerText||'').split('\n')[0]));
await p.tap('.bar-links a[href="#explore"]');await p.waitForTimeout(1500);ok('phone: Places tab marked',await p.evaluate(()=>document.querySelector('.bar-links a[aria-current]')?.textContent)==='Places');
await p.tap('.bar-links a[href="#where"]');await p.waitForTimeout(1500);ok('phone: Seasons tab scrolls there',Math.abs(await p.evaluate(()=>document.getElementById('where').getBoundingClientRect().top))<30,await p.evaluate(()=>document.getElementById('where').getBoundingClientRect().top));
await foot('phone');
// the trip, months and colours are on their own page
const album=async()=>{await p.goto(U.replace('?v=','album/?v='),{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1500)};
await album();await p.evaluate(()=>document.getElementById('chapters').scrollIntoView({behavior:'instant'}));await p.waitForTimeout(800);
ok('phone: chapter names',(await p.evaluate(()=>[...document.querySelectorAll('#chlist h3')].slice(0,4).map(h=>h.textContent).join('|')))==='Tokyo Station after dark|Fuji under the stars|Red-capped Jizo, Nikko|Tokyo Tower through the glass');
{const c=await p.evaluate(()=>{const l=document.getElementById('chlist');return {n:l.querySelectorAll('.ch').length,side:l.scrollWidth>l.clientWidth+50,pos:document.getElementById('chpos').textContent}});ok('phone: chapters swipe sideways',c.n>=8&&c.side&&/^1 \/ \d+/.test(c.pos),JSON.stringify(c))}
// lightbox
await p.tap('#chlist .chlead');await p.waitForTimeout(1200);ok('phone: photo opens full screen',await p.evaluate(()=>document.getElementById('lb').open));
ok('phone: full-screen image loaded',await p.evaluate(()=>document.getElementById('lbimg').naturalWidth>0));
ok('phone: name and Follow above the photo',await p.evaluate(()=>{const a=document.querySelector('#lb .vby'),r=a.getBoundingClientRect(),i=document.querySelector('#lb .lbf').getBoundingClientRect(),x=document.getElementById('lbx').getBoundingClientRect();return /^Lim Kar Hong\s*Follow$/.test(a.innerText.trim())&&/instagram\.com\/lim\.karhong/.test(a.href)&&r.height>=44&&r.bottom<=i.top&&r.right<x.left}));
await p.evaluate(()=>{const t=document.getElementById('lbs'),r=t.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/3,o={pointerId:1,pointerType:'touch',bubbles:true,clientX:x,clientY:y};t.dispatchEvent(new PointerEvent('pointerdown',o));t.dispatchEvent(new PointerEvent('pointerup',{...o,clientY:y+150}));t.dispatchEvent(new MouseEvent('click',{bubbles:true}))});
await p.waitForTimeout(400);ok('phone: swipe down closes',!(await p.evaluate(()=>document.getElementById('lb').open)));
const gc=()=>p.evaluate(()=>parseInt(document.getElementById('gcount').textContent.replace(/,/g,'')));   // the grid shows a first few, so count what it lists
const n0=await gc();
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>/^Sakura pink/.test(b.textContent))?.click());await p.waitForTimeout(800);
const n1=await gc();ok('phone: Colour and mood has only vertical photos',await p.evaluate(()=>{const v=window.atlasData.photos.filter(x=>x.ar<1).length,c=+document.querySelector('#chips [data-m=all] b').textContent,ids=[...document.querySelectorAll('#grid [data-id]')].map(b=>window.atlasData.photos.find(x=>x.id===b.dataset.id).ar);return c===v&&document.querySelectorAll('#wheel .d').length===v&&ids.length>0&&ids.every(a=>a<1)}));
ok('phone: mood filter narrows grid',n1>0&&n1<n0,n0+' -> '+n1);
// images
await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}});await p.waitForTimeout(1500);
const broken=await p.evaluate(()=>[...document.images].filter(im=>im.complete&&im.currentSrc&&im.naturalWidth===0).map(im=>im.currentSrc));ok('phone: no broken images',broken.length===0,broken.slice(0,3).join(' '));
ok('phone: no JS errors',p.errs.length===0,p.errs.slice(0,3).join(' | '));ok('phone: no failed requests',p.bad.length===0,p.bad.slice(0,3).join(' | '));
await p.context().close();

// ---------- Android-sized, dark mode ----------
p=await open({...devices['Pixel 7'],colorScheme:'dark'});
await p.evaluate(()=>scrollTo(0,document.getElementById('atlas').offsetTop));await p.waitForTimeout(800);
ok('android dark: page dark',await p.evaluate(()=>getComputedStyle(document.body).backgroundColor)!=='rgb(237, 239, 234)',await p.evaluate(()=>getComputedStyle(document.body).backgroundColor));
await p.screenshot({path:'v-dark.png'});ok('android dark: no JS errors',p.errs.length===0,p.errs.join('|'));await p.context().close();

// ---------- phone landscape ----------
p=await open({...devices['iPhone 13 landscape']});await p.screenshot({path:'v-land.png'});
const lo=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();const c=r('#hero .cap'),se=r('#hero .seasons'),f=r('#hero .follow');const hit=(a,b)=>!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);return {capSeasons:hit(c,se),capFollow:hit(c,f),seasonsFollow:hit(se,f)}});
ok('landscape: no overlapping hero text',!lo.capSeasons&&!lo.capFollow&&!lo.seasonsFollow,JSON.stringify(lo));await p.context().close();

// ---------- reduced motion ----------
p=await open({viewport:{width:390,height:844},reducedMotion:'reduce'});const r0=await cap(p);await p.waitForTimeout(3000);ok('reduced motion: starts paused',r0===await cap(p));await p.context().close();

// ---------- first visit hint ----------
p=await open({...devices['iPhone 13']},false);await p.waitForSelector('#hero .hint.show',{timeout:6000}).catch(()=>{});ok('first visit: hint shows',await p.evaluate(()=>document.querySelector('#hero .hint').classList.contains('show')),await p.evaluate(()=>document.querySelector('#hero .hint').textContent));await p.context().close();

// ---------- laptop ----------
p=await open({viewport:{width:1440,height:900}});
// another season's panel opens on its own photo (never blank), and nothing is laid out again meanwhile
{const d=await p.evaluate(async()=>{let cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>cls+=e.value)).observe({type:'layout-shift'});const w=ms=>new Promise(r=>setTimeout(r,ms)),on=()=>document.querySelector('#hero .pn.on').dataset.season,to=on()==='summer'?'autumn':'summer';
 document.querySelector(`.pn[data-season=${to}]`).click();await w(200);const op=+getComputedStyle(document.querySelector('.pn.on picture')).opacity,s=on();await w(1000);return{to,s,op,cls}});
ok('desktop: a season opens on its photo, not on black',d.s===d.to&&d.op>.9,JSON.stringify(d));ok('desktop: no layout shift when the season changes',d.cls<.05,String(d.cls))}
ok('laptop: bar hidden on cover',await p.evaluate(()=>getComputedStyle(document.getElementById('bar')).visibility)==='hidden');
await p.tap?.call; i=await idx(p);await p.keyboard.press('ArrowRight');await p.waitForTimeout(800);ok('laptop: arrow key next',await idx(p)===i+1);
i=await idx(p);{const r=await p.evaluate(()=>{const r=document.getElementById('year').getBoundingClientRect();return [r.left,r.width]});await p.mouse.click(r[0]+r[1]/2,450)}await p.waitForTimeout(800);ok('laptop: click next (no delay)',await idx(p)===i+1);
await p.mouse.move(700,450);await p.mouse.wheel(0,600);await p.waitForTimeout(900);ok('laptop: wheel scrolls page',await p.evaluate(()=>scrollY)>100,await p.evaluate(()=>scrollY));
await p.evaluate(()=>scrollTo(0,innerHeight*1.5));await p.waitForTimeout(800);ok('laptop: bar visible after cover',await p.evaluate(()=>getComputedStyle(document.getElementById('bar')).visibility)==='visible');
ok('laptop: bar shows name + links',await p.evaluate(()=>document.querySelector('.bar-name').offsetWidth>0&&document.querySelector('.bar-links').offsetWidth>0));
await p.evaluate(()=>{const b=document.querySelector('#hero .play');if(!b.classList.contains('paused'))b.click()});i=await idx(p);await p.keyboard.press('ArrowRight');await p.waitForTimeout(600);await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(800);ok('laptop: arrow keys ignored below cover',await idx(p)===i);
await p.evaluate(()=>scrollTo(0,document.getElementById('where').offsetTop));await p.waitForTimeout(800);
await p.click('.bar-links a[href="#atlas"]');await p.waitForTimeout(1500);ok('laptop: Map link lands under bar',Math.abs(await p.evaluate(()=>document.getElementById('atlas').getBoundingClientRect().top)-56)<3,await p.evaluate(()=>document.getElementById('atlas').getBoundingClientRect().top));
ok('laptop: no JS errors',p.errs.length===0,p.errs.join('|'));ok('laptop: no failed requests',p.bad.length===0,p.bad.join('|'));await p.context().close();

// ---------- deep link, 404, old address ----------
p=await open({viewport:{width:1440,height:900}});await p.goto(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+'#photo-pmxuhjhfrsyrg7',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(2000);
ok('photo link opens that photo',await p.evaluate(()=>document.getElementById('lb').open&&/Lake Kawaguchi|Kawaguchi/.test(document.getElementById('lbt').textContent)),await p.evaluate(()=>document.getElementById('lbt').textContent));
for(const [n,h] of [['shared page of a former cover photo','p/summer-3-fireworks-lake/'],['old link to a former cover photo','#s-summer-3-fireworks-lake']]){await p.goto('about:blank');await p.goto(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+h,{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(2000);ok(n+' opens it',await p.evaluate(()=>document.getElementById('lb')?.open&&/Lake Suwa/.test(document.getElementById('lbt').textContent)),p.url())}
// a hidden photo (app/data/similar.json: the wide hydrangea steps) opens the similar one that stays, and a saved trip follows it
await p.goto('about:blank');await p.goto(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+'#photo-pmxuhimx2im0bc',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(2000);ok('link to a hidden photo opens the similar one',await p.evaluate(()=>document.getElementById('lb').open&&location.hash==='#photo-pmxuhipca902lu'),p.url());
await p.goto('about:blank');await p.goto(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+'#trip-pmxuhimx2im0bc.pmxuhipca902lu',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(2000);ok('shared trip with a hidden photo still opens',await p.evaluate(()=>document.getElementById('trip').open&&/Meigetsu-in/.test(document.getElementById('trip').textContent)));
const r404=await p.goto(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+'nothing-here');await p.waitForTimeout(800);ok('404 page is the custom one',r404.status()===404&&/lost in the snow/.test(await p.content()));
ok('404 background photo loads',await p.evaluate(async()=>{const u=/url\("(.+?)"\)/.exec(getComputedStyle(document.body).backgroundImage)[1];const r=await fetch(u);return r.ok}));
await p.goto('https://karhonglim.github.io/ichigo-ichie/',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1500);ok('old address forwards',p.url().startsWith(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+''),p.url());
const og=await (await fetch(''+(process.env.SITE||'https://karhonglim.github.io/scenery-of-japan/')+'og.jpg')).status;ok('share preview image online',og===200);
await b.close();console.log(res.join('\n'));})();
