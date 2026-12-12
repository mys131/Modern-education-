const fs=require('fs');const {g,u}=require((process.env.W||'/tmp/cr')+'/'+(process.env.G||'g9')+'.json');
const out=[];const P=(id,m)=>out.push(id+' | '+m);
const ids={};
const all=[...g.map(l=>['L',l]),...u.map(x=>['U',x])];
for(const [k,l] of all){
  if(ids[l.id])P(l.id,'DUP_ID');ids[l.id]=1;
  if(!l.title||!l.title.trim())P(l.id,'NO_TITLE');
  if(k==='L'){ if(l.page&&!fs.existsSync(l.page))P(l.id,'MISSING_PAGE '+l.page);
    if(!l.page)P(l.id,'NO_PAGE');}
  const lv=l.levels||{}; const sets={...lv}; if(l.test)sets.test=l.test;
  if(k==='L'&&!Object.keys(lv).length)P(l.id,'NO_LEVELS');
  for(const n in sets){const arr=sets[n]||[];const seen={};
    arr.forEach((x,i)=>{const w=l.id+' '+n+'#'+(i+1);
      const qq=(x.q||'').trim(); if(!qq)P(w,'EMPTY_Q');
      if(seen[qq])P(w,'DUP_Q_IN_LEVEL: '+qq.slice(0,60));seen[qq]=1;
      if(x.type==='mcq'){const o=x.options||[];
        if(o.length<2)P(w,'FEW_OPTIONS');
        if(!(Number.isInteger(x.answer)&&x.answer>=0&&x.answer<o.length))P(w,'BAD_ANSWER_IDX '+x.answer);
        const t=o.map(s=>String(s).trim());if(new Set(t).size!==t.length)P(w,'DUP_OPTIONS: '+t.join(' / '));
        if(t.some(s=>!s))P(w,'EMPTY_OPTION');
      } else if(x.type==='tfr'){ if(typeof x.answer!=='boolean')P(w,'TFR_ANSWER_NOT_BOOL');
        const r=x.reasons||[]; if(!(Number.isInteger(x.reason)&&x.reason>=0&&x.reason<r.length))P(w,'BAD_REASON_IDX');
      } else if(x.type==='essay'){ if(!(x.model||'').trim())P(w,'NO_MODEL_ANSWER'); }
      else P(w,'UNKNOWN_TYPE '+x.type);
      const txt=JSON.stringify(x);
      if(/undefined|null|NaN|TODO|lorem|\?\?\?|�/i.test(txt.replace(/"(answer|reason)":null/g,'')))P(w,'SUSPECT_TOKEN: '+(txt.match(/undefined|null|NaN|TODO|lorem|\?\?\?|�/i)||[])[0]);
    });}
}
// numbering
const grp={};g.forEach(l=>{const k=l.subject+'-t'+l.term+'-u'+l.unit;(grp[k]=grp[k]||[]).push(l.no)});
for(const k in grp){const a=grp[k].slice().sort((x,y)=>x-y);a.forEach((v,i)=>{if(i&&v===a[i-1])P(k,'DUP_LESSON_NO '+v)});}
const tt={};g.forEach(l=>{const k=l.subject+'|'+l.title.trim();if(tt[k])P(l.id,'DUP_TITLE with '+tt[k]+': '+l.title);tt[k]=l.id});
fs.writeFileSync((process.env.W||'/tmp/cr')+'/struct.txt',out.join('\n'));
const c={};out.forEach(s=>{const m=s.split(' | ')[1].split(/[ :]/)[0];c[m]=(c[m]||0)+1});console.log(c);
