import sys,re
from fractions import Fraction as F
def val(s):
    s=s.strip().replace(',','')
    m=re.fullmatch(r'(−?)(\d+) (\d+)/(\d+)(.*)',s)
    if m: v=int(m.group(2))+F(int(m.group(3)),int(m.group(4))); return (-v if m.group(1) else v, m.group(5).strip())
    m=re.fullmatch(r'(−?)(\d+(?:\.\d+)?(?:/\d+)?)(.*)',s)
    if m:
        v=F(m.group(2)); return (-v if m.group(1) else v, m.group(3).strip())
    return None
for f in sys.argv[1:]:
    for i,l in enumerate(open(f),1):
        if not l.startswith('M ') or '||' not in l: continue
        opts=l.split('||',1)[1].split('>>')[0].split('|')
        vs=[val(o) for o in opts]
        vs=[v for v in vs if v]
        if len(vs)!=len(set(vs)): print(f.split('/')[-1],i,l.strip()[:120])
