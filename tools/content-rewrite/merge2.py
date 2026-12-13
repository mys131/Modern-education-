import json,sys,glob,random,re
DATA=sys.argv[1]; SRC=sys.argv[2]
new={}
for f in sorted(glob.glob(SRC+'/*.json')):
    new.update(json.load(open(f,encoding='utf-8')))
PAT={'easy':'mmmm','medium':'mtetmet','hard':'metmetmete'}
def check(id_,lv,qs):
    errs=[]
    for i,q in enumerate(qs):
        w=f'{id_} {lv}#{i+1}'
        t=q.get('type')
        if not q.get('q'): errs.append(w+' empty q')
        if t=='mcq':
            o=q['options']; a=q['answer']
            if len(o)!=4 or len(set(o))!=4: errs.append(w+' options')
            if not (isinstance(a,int) and 0<=a<4): errs.append(w+' answer')
            if not q.get('why'): errs.append(w+' why')
        elif t=='tfr':
            if not isinstance(q['answer'],bool): errs.append(w+' tf answer')
            r=q['reasons']
            if len(r)!=3 or not(0<=q['reason']<3): errs.append(w+' reasons')
        elif t=='essay':
            if not q.get('model'): errs.append(w+' model')
        else: errs.append(w+' type '+str(t))
    if ''.join(x['type'][0] for x in qs)!=PAT[lv]: errs.append(f'{id_} {lv} pattern')
    return errs
errs=[]
for id_,v in new.items():
    for lv in PAT: errs+=check(id_,lv,v[lv])
if errs: print('\n'.join(errs)); sys.exit(1)
# shuffle mcq option order so the correct answer isn't always in the same place (stable seed)
def shuffled(q,seed):
    if q['type']!='mcq': 
        if q['type']=='tfr':
            rnd=random.Random(seed); idx=list(range(3)); rnd.shuffle(idx)
            q=dict(q); r=q['reasons']; q['reasons']=[r[i] for i in idx]; q['reason']=idx.index(q['reason'])
        return q
    rnd=random.Random(seed); idx=list(range(4)); rnd.shuffle(idx)
    q=dict(q); o=q['options']; q['options']=[o[i] for i in idx]; q['answer']=idx.index(q['answer']); return q
lines=open(DATA,encoding='utf-8').read().split('\n')
done=set(); objs={}
for n,line in enumerate(lines):
    m=re.match(r'\{"id": "([^"]+)"',line)
    if not m: continue
    id_=m.group(1)
    body=line.rstrip()
    comma=body.endswith(',')
    o=json.loads(body[:-1] if comma else body); objs[id_]=(n,o,comma)
    if id_ in new:
        v=new[id_]
        o['summary']=v['summary']; o['notes']=v['notes']; o['exercises']=v['exercises']
        o['levels']={lv:[shuffled(q,f'{id_}{lv}{i}') for i,q in enumerate(v[lv])] for lv in PAT}
        lines[n]=json.dumps(o,ensure_ascii=False)+(',' if comma else ''); done.add(id_)
# rebuild unit quizzes from the new lesson questions of that unit
units={}
for id_ in done:
    uid=id_.rsplit('-',1)[0]; units.setdefault(uid,[]).append(id_)
for uid,lids in units.items():
    if uid not in objs: continue
    n,o,comma=objs[uid]
    need=[k for k in objs if k.startswith(uid+'-')]
    if set(need)-set(lids): print('unit incomplete, skipped',uid); continue
    pool={lv:[q for l in sorted(lids) for q in json.loads(lines[objs[l][0]].rstrip(',')) ['levels'][lv]] for lv in PAT}
    rnd=random.Random(uid)
    def uq(c,k):
        c=c[:]; rnd.shuffle(c); out=[]; seen=set()
        for q in c:
            if q['q'].strip() in seen: continue
            seen.add(q['q'].strip()); out.append(q)
            if len(out)==k: return out
        return out+[q for q in c if q not in out][:k-len(out)]
    def pick(lv,k,types=None):
        c=[q for q in pool[lv] if not types or q['type'] in types]; return uq(c,k)
    o['levels']={'easy':pick('easy',4),'medium':pick('medium',5),'hard':pick('hard',5)}
    used={json.dumps(q,ensure_ascii=False) for lv in o['levels'] for q in o['levels'][lv]}
    rest=[q for lv in ('easy','medium','hard') for q in pool[lv] if json.dumps(q,ensure_ascii=False) not in used]
    mc=[q for q in rest if q['type']!='essay']; es=[q for q in rest if q['type']=='essay']
    allq=[q for lv in ('easy','medium','hard') for q in pool[lv]]
    if len(mc)<21:
        pop=[q for q in allq if q['type']!='essay' and q not in mc]; mc=mc+rnd.sample(pop,min(len(pop),21-len(mc)))
    if len(es)<4:
        pop=[q for q in allq if q['type']=='essay' and q not in es]; es=es+rnd.sample(pop,min(len(pop),4-len(es)))
    test=uq(mc,21)+uq(es,4); rnd.shuffle(test); o['test']=test
    lines[n]=json.dumps(o,ensure_ascii=False)+(',' if comma else ''); done.add(uid)
open(DATA,'w',encoding='utf-8').write('\n'.join(lines))
print('updated',sorted(done))
