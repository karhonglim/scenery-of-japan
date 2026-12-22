const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const U=process.argv[2]||'http://localhost:8811/';
for(const [n,o] of [['ph',{...devices['iPhone 13']}],['dt',{viewport:{width:1440,height:900}}],['rm',{...devices['iPhone 13'],reducedMotion:'reduce'}]]){
 const ctx=await b.newContext(o);await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/,r=>r.abort());
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('seen-hint','1');window.__t=[];window.goatcounter={count:x=>__t.push(x.path)}});
 await p.goto(U+'album/',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1000);
 await p.evaluate(()=>{const c=document.getElementById('collage');const say=document.querySelector('.cl-say');scrollTo({top:innerWidth<=640?say.getBoundingClientRect().bottom+scrollY-innerHeight*.4:c.offsetTop+c.offsetHeight/2-innerHeight/2,behavior:'instant'})});await p.waitForTimeout(1200);
 const tf=await p.evaluate(()=>[...document.querySelectorAll('.cl-ph')].map(f=>f.style.transform||'-').join(' '));
 await p.locator('#collage button[data-id]').nth(3).click();await p.waitForTimeout(800);
 const lb=await p.evaluate(()=>({open:document.getElementById('lb').open}));
 await p.keyboard.press('Escape');await p.waitForTimeout(500);
 const tracks=await p.evaluate(()=>window.__t);
 console.log(n,{transforms:tf.slice(0,80),lightbox:lb,tracks,errs});
 await ctx.close();}
await b.close();})();
