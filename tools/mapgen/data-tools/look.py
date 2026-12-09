"""look.py <id> <regex> [catregex] : list matching names with coords (for checking pins)"""
import sys,os,json,re
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
d=json.load(open(f'{DATA}/{sys.argv[1]}.json'))
rx=re.compile(sys.argv[2],re.I); cr=re.compile(sys.argv[3],re.I) if len(sys.argv)>3 else None
def cen(g):
    if g['t']=='pt':return g['c']
    p=g['c'][0][0] if g['t']=='pg' else g['c'][0]
    if not p or not isinstance(p[0],(list,tuple)): return p if p else [0,0]
    return [sum(x for x,_ in p)/len(p),sum(y for _,y in p)/len(p)]
rows=[(p['n'],p.get('cat'),p['conf'],p['c']) for p in d['places'] if p['n'] and rx.search(p['n'])]
for k in ['infra','landuse','water','land']:
    rows+=[(r['n'],k+':'+str(r['c']),1,cen(r['g'])) for r in d[k] if r['n'] and rx.search(r['n'])]
rows+=[(b['n'],'bldg:'+str(b['c']),1,b['p']) for b in d.get('buildings',[]) if rx.search(b['n'])]
if cr: rows=[r for r in rows if cr.search(str(r[1]))]
for r in sorted(rows,key=lambda r:-r[2])[:40]: print(f"{r[3][1]:.5f},{r[3][0]:.5f}  {r[2]:.2f}  {r[1]}  | {r[0]}")
