const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const base='file://'+path.resolve('index.html');
for(const r of process.argv.slice(2)){await p.goto(base+'#'+r);await p.waitForTimeout(700);const t=(await p.innerText('body')).slice(0,120).replace(/\s+/g,' ');console.log(r,'|',t)}
console.log('errors',errs);await b.close()})();
