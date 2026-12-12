import sys
for f in sys.argv[1:]:
    for i,l in enumerate(open(f),1):
        if l.startswith('M ') and '||' in l:
            o=[x.strip() for x in l.split('||',1)[1].split('>>')[0].split('|')]
            if len(set(o))!=len(o) or len(o)!=4: print(f,i,o)
