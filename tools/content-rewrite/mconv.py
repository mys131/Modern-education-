import re,sys
from fractions import Fraction as F
src,dst=sys.argv[1],sys.argv[2]
t=open(src).read()
# check simple equations a op b = c (chains of single ops)
def num(s):
    s=s.replace(',','')
    if '/' in s: return F(s)
    return F(s)
bad=0
pat=re.compile(r'(?<![\d/.,])(\d[\d,]*(?:\.\d+)?(?:/\d+)?)\s*([+\-−×÷])\s*(\d[\d,]*(?:\.\d+)?(?:/\d+)?)\s*=\s*(−?\d[\d,]*(?:\.\d+)?(?:/\d+)?)(?![\d.]*\s*[+\-−×÷]\s*\d)')
for ln,line in enumerate(t.split('\n'),1):
    for m in pat.finditer(line):
        a,op,b,c=m.groups()
        # skip if preceded by operator (chain)
        pre=line[:m.start()].rstrip()
        if pre and pre[-1] in '+-−×÷(': continue
        try:
            a,b=num(a),num(b); cc=num(c.replace('−','-'))
            r={'+':a+b,'-':a-b,'−':a-b,'×':a*b,'÷':a/b if b else None}[op]
            if r!=cc: print('EQ?',ln,m.group(0)); bad+=1
        except Exception as e: pass
d='0123456789'; ar='٠١٢٣٤٥٦٧٨٩'
t=re.sub(r'(?<=\d),(?=\d)','٬',t)
t=re.sub(r'(?<=\d)\.(?=\d)','٫',t)
t=t.replace('%','٪')
t=t.translate(str.maketrans(d,ar))
t=re.sub(r'@g٦-math-(\d)','@g6-math-\\1',t)
t=re.sub(r'^@(.*)$',lambda m:'@'+m.group(1).translate(str.maketrans(ar,d)),t,flags=re.M)
open(dst,'w').write(t)
print('bad',bad)
