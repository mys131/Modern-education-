import sys
exp='mmmm'+'mtetmet'+'metmetmete'
cur=None;p=''
def show():
    if cur:
        ok='OK' if p==exp else 'BAD'
        if ok=='BAD':
            # find first mismatch
            i=next((k for k in range(max(len(p),len(exp))) if k>=len(p) or k>=len(exp) or p[k]!=exp[k]),None)
            print(cur,ok,len(p),p,'first mismatch at q#',i+1)
for l in open(sys.argv[1],encoding='utf-8'):
    l=l.strip()
    if l.startswith('@'): show();cur=l;p=''
    elif l[:2] in('M ',): p+='m'
    elif l[:2] in('T+','T-'): p+='t'
    elif l[:2]=='W ': p+='e'
show()
