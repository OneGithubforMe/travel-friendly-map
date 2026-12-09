import requests, re, io, pyarrow.parquet as pq, pyarrow as pa, json, os, sys, concurrent.futures as cf
B="https://overturemaps-us-west-2.s3.amazonaws.com"
REL="release/2026-11-18.0"
import os
S=requests.Session(); S.verify=os.environ.get("REQUESTS_CA_BUNDLE") or True
def ls(prefix):
    keys=[];tok=None
    while True:
        p={"list-type":"2","prefix":prefix}
        if tok:p["continuation-token"]=tok
        r=S.get(B+"/",params=p,timeout=60).text
        keys+=[(k,int(s)) for k,s in re.findall(r"<Key>([^<]+)</Key>.*?<Size>(\d+)</Size>",r)]
        m=re.search(r"<NextContinuationToken>([^<]+)",r)
        if not m:break
        tok=m.group(1)
    return keys
class RF(io.RawIOBase):
    def __init__(s,key,size):s.url=B+"/"+key;s.size=size;s.pos=0
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.pos
    def seek(s,o,w=0):
        s.pos={0:o,1:s.pos+o,2:s.size+o}[w];return s.pos
    def read(s,n=-1):
        if n<0:n=s.size-s.pos
        if n==0 or s.pos>=s.size:return b""
        end=min(s.size,s.pos+n)-1
        for i in range(4):
            try:
                d=S.get(s.url,headers={"Range":f"bytes={s.pos}-{end}"},timeout=120).content;break
            except Exception as e: 
                if i==3:raise
        s.pos+=len(d);return d
    def readinto(s,b):
        d=s.read(len(b));b[:len(d)]=d;return len(d)
META={}
def footer(key,size):
    f=pq.ParquetFile(io.BufferedReader(RF(key,size),buffer_size=1<<20))
    return f
def rg_bboxes(f):
    md=f.metadata;names=[md.schema.column(i).path for i in range(md.num_columns)]
    idx={n:i for i,n in enumerate(names)}
    out=[]
    for g in range(md.num_row_groups):
        rg=md.row_group(g)
        try:
            st=lambda c:rg.column(idx[c]).statistics
            out.append((st("bbox.xmin").min,st("bbox.xmax").max,st("bbox.ymin").min,st("bbox.ymax").max))
        except Exception: out.append(None)
    return out
def fetch(theme,typ,bbox,cols=None,cache=True):
    """bbox=(w,s,e,n). returns list of dict rows"""
    pre=f"{REL}/theme={theme}/type={typ}/"
    cfile=f"/tmp/ovt/idx_{theme}_{typ}.json"
    if os.path.exists(cfile): idx=json.load(open(cfile))
    else:
        keys=ls(pre)
        def one(ks):
            k,s=ks
            try:return [k,s,rg_bboxes(footer(k,s))]
            except Exception as e:return [k,s,None]
        with cf.ThreadPoolExecutor(8) as ex: idx=list(ex.map(one,keys))
        json.dump(idx,open(cfile,"w"))
    w,s,e,n=bbox;rows=[]
    jobs=[]
    for k,sz,rgs in idx:
        if not rgs:continue
        hit=[g for g,b in enumerate(rgs) if b and not(b[0]>e or b[1]<w or b[2]>n or b[3]<s)]
        if hit:jobs.append((k,sz,hit))
    def rd(j):
        k,sz,hit=j;f=footer(k,sz)
        t=f.read_row_groups(hit,columns=cols)
        bb=t.column("bbox").to_pylist();keep=[i for i,b in enumerate(bb) if not(b["xmin"]>e or b["xmax"]<w or b["ymin"]>n or b["ymax"]<s)]
        return t.take(pa.array(keep, type=pa.int64())).to_pylist() if keep else []
    with cf.ThreadPoolExecutor(6) as ex:
        for r in ex.map(rd,jobs):rows+=r
    return rows
