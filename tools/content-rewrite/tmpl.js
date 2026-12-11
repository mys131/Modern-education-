// template/filler detection: options & stems repeated across many lessons
const {g,u}=require((process.env.W||'/tmp/cr')+'/'+(process.env.G||'g9')+'.json');
const opt={},stem={},why={};
const norm=s=>String(s).replace(/[ً-ْ]/g,'').replace(/[«»"()]/g,'').trim();
for(const l of g){const seenO=new Set,seenS=new Set,seenW=new Set;for(const lv in l.levels||{})for(const x of l.levels[lv]||[]){
 (x.options||[]).concat(x.reasons||[]).forEach(o=>seenO.add(norm(o)));
 seenS.add(norm(x.q).replace(/[«"].*?[»"]/g,'…').slice(0,40)); if(x.why)seenW.add(norm(x.why).slice(0,40));}
 seenO.forEach(o=>(opt[o]=opt[o]||[]).push(l.id));seenS.forEach(o=>(stem[o]=stem[o]||[]).push(l.id));seenW.forEach(o=>(why[o]=why[o]||[]).push(l.id));}
const top=(m,n)=>Object.entries(m).filter(e=>e[1].length>=n).sort((a,b)=>b[1].length-a[1].length);
const by={};g.forEach(l=>by[l.subject]=(by[l.subject]||0)+1);console.log('lessons',g.length,by);
for(const [name,m] of [['OPTIONS',opt],['STEMS',stem],['WHY',why]]){const t=top(m,Math.max(5,g.length*0.04));console.log('\n==',name,'shared by >=',Math.max(5,Math.round(g.length*0.04)),'lessons:',t.length);
 t.slice(0,25).forEach(([k,v])=>{const s={};v.forEach(id=>{const l=g.find(x=>x.id===id);s[l.subject]=(s[l.subject]||0)+1});console.log(v.length,JSON.stringify(s),'|',k.slice(0,70))});}
