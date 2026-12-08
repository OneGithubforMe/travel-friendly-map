"""Fetch real map data for one city from Overture Maps (OSM-derived streets/water/land use + places).
Usage: python3 fetch_city.py <id> <west> <south> <east> <north>
Writes tools/mapgen/data/<id>.json (lon/lat, lightly simplified)."""
import sys, os, json, time
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data"); os.makedirs(DATA, exist_ok=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ovlib import fetch
from shapely import wkb
from shapely.geometry import box as sbox
cid = sys.argv[1]; bb = tuple(map(float, sys.argv[2:6]))
clip = sbox(*bb)
TOL = 0.000015
def geo(g):
    s = wkb.loads(g)
    s = s.intersection(clip) if not clip.contains(s) else s
    if s.is_empty: return None
    s = s.simplify(TOL, preserve_topology=False)
    def ring(cs): return [[round(x, 6), round(y, 6)] for x, y in cs]
    t = s.geom_type
    if t == 'Point': return {'t': 'pt', 'c': [round(s.x, 6), round(s.y, 6)]}
    if t == 'LineString': return {'t': 'ln', 'c': [ring(s.coords)]}
    if t == 'MultiLineString': return {'t': 'ln', 'c': [ring(l.coords) for l in s.geoms]}
    if t == 'Polygon': return {'t': 'pg', 'c': [[ring(s.exterior.coords)] + [ring(i.coords) for i in s.interiors]]}
    if t == 'MultiPolygon': return {'t': 'pg', 'c': [[ring(p.exterior.coords)] + [ring(i.coords) for i in p.interiors] for p in s.geoms]}
    if t == 'GeometryCollection':
        parts = [geo_s(x) for x in s.geoms]
        return None
    return None
def geo_s(x): return None
def nm(r):
    n = r.get('names') or {}
    p = n.get('primary')
    com = dict(n.get('common') or [])
    return com.get('en') or p
out = {'id': cid, 'bbox': bb, 'source': 'Overture Maps 2026-11-18.0 (OpenStreetMap contributors, ODbL; places CDLA-2.0)'}
t = time.time()
seg = fetch('transportation', 'segment', bb, cols=['names', 'subtype', 'class', 'geometry', 'bbox'])
out['streets'] = [x for x in ({'c': r['class'] or r['subtype'], 's': r['subtype'], 'n': nm(r), 'g': geo(r['geometry'])} for r in seg) if x['g']]
for th, ty, key, cols in [('base', 'water', 'water', ['names', 'subtype', 'class', 'is_intermittent', 'geometry', 'bbox']),
                          ('base', 'land_use', 'landuse', ['names', 'subtype', 'class', 'geometry', 'bbox']),
                          ('base', 'land', 'land', ['names', 'subtype', 'class', 'geometry', 'bbox']),
                          ('base', 'infrastructure', 'infra', ['names', 'subtype', 'class', 'geometry', 'bbox'])]:
    rows = fetch(th, ty, bb, cols=cols)
    L = []
    for r in rows:
        g = geo(r['geometry'])
        if not g: continue
        if key == 'land' and not nm(r) and g['t'] != 'pg': continue
        L.append({'s': r['subtype'], 'c': r['class'], 'n': nm(r), 'g': g})
    out[key] = L
pl = fetch('places', 'place', bb, cols=['names', 'confidence', 'categories', 'basic_category', 'taxonomy', 'geometry', 'bbox', 'operating_status', 'addresses'])
P = []
for r in pl:
    s = wkb.loads(r['geometry'])
    if r.get('operating_status') not in (None, 'open'): continue
    tax = r.get('taxonomy') or {}
    P.append({'n': nm(r), 'cat': r.get('basic_category') or (tax.get('primary')), 'tax': tax.get('hierarchy'), 'conf': round(r['confidence'] or 0, 2),
              'c': [round(s.x, 6), round(s.y, 6)], 'addr': ((r.get('addresses') or [{}])[0] or {}).get('freeform')})
out['places'] = P
bl = fetch('buildings', 'building', bb, cols=['names', 'subtype', 'class', 'geometry', 'bbox'])
out['buildings'] = []
for r in bl:
    if not nm(r): continue
    c = wkb.loads(r['geometry']).centroid
    out['buildings'].append({'n': nm(r), 's': r['subtype'], 'c': r['class'], 'p': [round(c.x, 6), round(c.y, 6)]})
dv = fetch('divisions', 'division', bb, cols=['names', 'subtype', 'class', 'geometry', 'bbox'])
out['divisions'] = [{'n': nm(r), 's': r['subtype'], 'c': [round(wkb.loads(r['geometry']).x, 6), round(wkb.loads(r['geometry']).y, 6)]} for r in dv if wkb.loads(r['geometry']).geom_type == 'Point']
json.dump(out, open(f'{DATA}/{cid}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(cid, {k: len(v) for k, v in out.items() if isinstance(v, list)}, round(time.time() - t), 's')
