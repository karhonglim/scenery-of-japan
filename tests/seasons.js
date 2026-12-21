const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const U=process.argv[2]||'http://localhost:8811/';
for(const [n,o] of [['ph',{...devices['iPhone 13']}],['dt',{viewport:{width:1440,height:900}}],['rm',{...devices['iPhone 13'],reducedMotion:'reduce'}]]){
 const ctx=await b.newContext(o);await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/,r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('seen-hint','1');window.__t=[];window.goatcounter={count:x=>__t.push(x.path)}});
 await p.goto(U,{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1000);
 await p.evaluate(()=>{const c=document.getElementById('collage');const say=document.querySelector('.cl-say');scrollTo({top:innerWidth<=640?say.getBoundingClientRect().bottom+scrollY-innerHeight*.4:c.offsetTop+c.offsetHeight/2-innerHeight/2,behavior:'instant'})});await p.waitForTimeout(1200);   // phones: the card waits until the headline has passed
 const tf=await p.evaluate(()=>[...document.querySelectorAll('.cl-ph')].map(f=>f.style.transform||'-').join(' '));
 const vis=await p.evaluate(()=>document.getElementById('nextcard').classList.contains('on'));
 await p.locator('#collage button[data-id]').nth(3).click();await p.waitForTimeout(800);
 const lb=await p.evaluate(()=>({open:document.getElementById('lb').open}));
 await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await p.evaluate(()=>{const say=document.querySelector('.cl-say');if(innerWidth<=640)scrollTo({top:say.getBoundingClientRect().bottom+scrollY-innerHeight*.4,behavior:'instant'})});await p.waitForTimeout(900);
 await p.locator('#ncgo').click();await p.waitForTimeout(1500);
 const after=await p.evaluate(()=>({month:document.querySelector('#mpick [aria-pressed=true]')?.textContent,monthsTop:Math.round(document.getElementById('months').getBoundingClientRect().top),tone:document.body.dataset.tone,card:document.getElementById('nextcard').classList.contains('on')}));
 await p.evaluate(()=>{const c=document.getElementById('collage'),say=document.querySelector('.cl-say');scrollTo({top:innerWidth<=640?say.getBoundingClientRect().bottom+scrollY-innerHeight*.4:c.offsetTop,behavior:'instant'})});await p.waitForTimeout(900);
 const back=await p.evaluate(()=>document.getElementById('nextcard').classList.contains('on'));
 await p.locator('#ncx').click();await p.waitForTimeout(500);
 const closed=await p.evaluate(()=>({on:document.getElementById('nextcard').classList.contains('on'),until:(+localStorage.getItem('nextcard-hidden')-Date.now())/864e5|0,vis:getComputedStyle(document.getElementById('nextcard')).visibility}));
 const tracks=await p.evaluate(()=>window.__t);
 console.log(n,{transforms:tf.slice(0,80),cardInCollage:vis,lightbox:lb,afterCard:after,cardBack:back,closed,tracks,errs});
 await ctx.close();}
await b.close();})();
