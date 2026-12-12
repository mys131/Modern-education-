import sys,glob,re,json
g=sys.argv[1]  # usage: python3 -I tools/content-rewrite/templated.py g7
M=['عكس القاعدة','غير صحيح علميًا','لا علاقة له بالدرس','إجابة غير دقيقة','مثال خاطئ','قيمة غير منطقية','الفكرة الأولى']
for f in sorted(glob.glob('data-*.js')):
  n=t=0
  for l in open(f):
    if '"id":"%s-'%g in l or "\"id\": \"%s-"%g in l:
      n+=1
      if any(m in l for m in M): t+=1
  if n: print(f,n,'templated',t)
