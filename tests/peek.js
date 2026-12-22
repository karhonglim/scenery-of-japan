const {chromium,devices}=require('playwright');
(async()=>{
  const b=await chromium.launch();const U=process.argv[2]||'http://localhost:8811/';
  const ctx=await b.newContext({...devices['iPhone 13']});await ctx.route(/gc\.zgo\.at|cdn\.jsdelivr\.net/,r=>r.abort());const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('seen-hint','1');navigator.vibrate=()=>true});
  await p.goto(U+'album/',{waitUntil:'networkidle'}).catch(()=>{});await p.waitForTimeout(1500);
  const cdp=await ctx.newCDPSession(p);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const centre=async sel=>{const r=await p.locator(sel).first().boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
  const state=()=>p.evaluate(()=>({peek:document.querySelector('.peek').classList.contains('on'),cap:document.querySelector('.peek p').textContent,lb:document.getElementById('lb').open,y:Math.round(scrollY)}));

  // trip: hold
  await p.evaluate(()=>document.querySelector('#chlist .chlead').scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(800);
  let [x,y]=await centre('#chlist .chlead');
  await touch('touchStart',x,y);await p.waitForTimeout(650);
  const during=await state();await p.screenshot({path:'peek-on.png'});
  await touch('touchMove',x,y+60);await p.waitForTimeout(150);const moved=await state();
  await touch('touchEnd');await p.waitForTimeout(500);const after=await state();
  console.log('hold on trip photo:',JSON.stringify(during));
  console.log('finger moves while enlarged: still enlarged',moved.peek,', page did not scroll',moved.y===during.y);
  console.log('after letting go: enlarged',after.peek,', full screen opened',after.lb,'(should both be false)');

  // trip: quick tap still opens full screen
  await touch('touchStart',x,y);await p.waitForTimeout(80);await touch('touchEnd');await p.waitForTimeout(900);
  console.log('quick tap opens full screen:',(await state()).lb);
  await p.evaluate(()=>document.getElementById('lb').close());await p.waitForTimeout(300);

  // scrolling over a photo doesn't enlarge it
  [x,y]=await centre('#chlist .chlead');
  await touch('touchStart',x,y);for(let k=1;k<=6;k++){await touch('touchMove',x,y-k*25);await p.waitForTimeout(30)}
  await p.waitForTimeout(500);const sc=await state();await touch('touchEnd');
  console.log('swipe over photo: enlarged',sc.peek,'(should be false)');

  // months strip and colour grid
  for(const sel of ['#mstrip button','#grid button','.wall']){
    if(!await p.$(sel)){console.log(sel,'is not on the page');continue}   // wallpapers can be switched off (app/data/site.ts)
    await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'}),sel);await p.waitForTimeout(700);
    [x,y]=await centre(sel);await touch('touchStart',x,y);await p.waitForTimeout(650);const s=await state();await touch('touchEnd');await p.waitForTimeout(400);
    console.log('hold on',sel,'->',s.peek,JSON.stringify(s.cap),'| after: lightbox',(await state()).lb);
    await p.evaluate(()=>document.getElementById('lb').open&&document.getElementById('lb').close());
  }
  console.log('errors',errs);await b.close();
})();
