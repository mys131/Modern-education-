// Screenshot a lesson page: node tools/content-rewrite/pgshot.js lesson-x.html /tmp/out  → /tmp/out-0.png … -3.png (start screen, then scenes)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(u=>!u.href.startsWith('file:'),r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForTimeout(500);
await p.screenshot({path:process.argv[3]+'-0.png'});
await p.click('#bigplay').catch(e=>errs.push('click '+e.message));
for(const k of [1,2,3]){ for(let i=0;i<k*2;i++){await p.click('#next').catch(()=>{});} await p.waitForTimeout(1500); await p.screenshot({path:process.argv[3]+'-'+k+'.png'}); }
const n=await p.evaluate(()=>document.querySelectorAll('#bar > *').length);
console.log('segments',n,'errors',errs);await b.close()})();
