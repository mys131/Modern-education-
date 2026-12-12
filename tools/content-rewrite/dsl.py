import json,sys,os
src,out=sys.argv[1],sys.argv[2]
res={};cur=None;qs=[]
def flush():
    if cur:
        assert len(qs)==21,(cur['id'],len(qs))
        d=cur['d'];d['easy']=qs[:4];d['medium']=qs[4:11];d['hard']=qs[11:]
        res[cur['id']]=d
for raw in open(src,encoding='utf-8'):
    l=raw.strip()
    import re
    assert not re.search('[\uff10-\uff19\u3000-\u30ff]',l),('bad char',l)
    if not l or l.startswith('//'):continue
    if l.startswith('@'):
        flush();cur={'id':l[1:].strip(),'d':{'summary':'','notes':[],'exercises':[]}};qs=[];continue
    k,_,v=l.partition(' ');d=cur['d']
    if k=='S':d['summary']=v
    elif k=='N':d['notes'].append(v)
    elif k=='X':d['exercises'].append(v)
    elif k=='M':
        q,_,r=v.partition(' || ');o,_,why=r.partition(' >> ');o=[x.strip() for x in o.split(' | ')]
        assert len(o)==4 and why,(cur['id'],v)
        qs.append({'type':'mcq','q':q.strip(),'options':o,'answer':0,'why':why.strip()})
    elif k in('T+','T-'):
        q,_,r=v.partition(' >> ');rs=[x.strip() for x in r.split(' | ')];assert len(rs)==3,(cur['id'],v)
        qs.append({'type':'tfr','q':q.strip(),'answer':k=='T+','reasons':rs,'reason':0,'why':rs[0]})
    elif k=='W':
        q,_,m=v.partition(' >> ');assert m,(cur['id'],v);qs.append({'type':'essay','q':q.strip(),'model':m.strip()})
    else: raise SystemExit('bad line '+l)
flush()
os.makedirs(out,exist_ok=True)
json.dump(res,open(os.path.join(out,os.path.basename(src)+'.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
print(src,len(res))
