const {chromium,devices}=require('playwright');
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/,r=>r.abort());const p=await ctx.newPage();
  await p.addInitScript(()=>localStorage.setItem('seen-hint','1'));
  await p.goto((process.argv[2]||'http://localhost:8811/')+'album/',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1500);
  const tops=()=>p.evaluate(()=>Object.fromEntries(['atlas','chapters','months','mood','wallpapers','about'].filter(id=>document.getElementById(id)).map(id=>[id,Math.round(document.getElementById(id).getBoundingClientRect().top+scrollY)])));
  const before=await tops();
  // scroll slowly to the bottom so every lazy image loads
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,80))}});
  await p.waitForTimeout(2000);
  const after=await tops();
  console.log('section tops before images load:',JSON.stringify(before));
  console.log('section tops after images load: ',JSON.stringify(after));
  const g=await p.evaluate(()=>{const b=document.querySelector('#grid button');return {style:b.getAttribute('style'),h:b.getBoundingClientRect().height}});
  console.log('a grid tile:',JSON.stringify(g));
  await b.close();
})();
