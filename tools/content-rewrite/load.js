const fs=require('fs'),vm=require('vm');
const ctx={LESSONS:[],UNITS:[],window:{},console};vm.createContext(ctx);
for(const f of fs.readdirSync('.').filter(f=>/^data-.*\.js$/.test(f))){try{vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f})}catch(e){console.error('LOADERR',f,e.message)}}
module.exports=ctx;
if(require.main===module){
 const g=ctx.LESSONS.filter(l=>l.grade===(process.env.G||'g9')), u=ctx.UNITS.filter(l=>l.grade===(process.env.G||'g9'));
 console.log('lessons',g.length,'units',u.length);
 const by={};g.forEach(l=>{const k=l.subject+' t'+l.term;by[k]=(by[k]||0)+1});console.log(by);
 console.log(Object.keys(g[0]));
 fs.writeFileSync((process.env.W||'/tmp/cr')+'/'+(process.env.G||'g9')+'.json',JSON.stringify({g,u}));
}
