import sys
from geom import *
OUT=sys.argv[1]
def D1():
    w=24
    return [ring(128,52,32,12), bar(112,84,58,206,w,"flat","round"), bar(144,84,198,206,w,"flat","round"), bar(86,150,170,150,w,"round","round")]
def C2():
    w=26
    return [disc(128,62,40), rect(115,96,w,118), band(128,148,70,w,14,166,"flat","flat"), barb(128,148,70,w,14,0), barb(128,148,70,w,166,1)]
def B2():
    w=24
    return [disc(128,50,34), rect(116,76,w,142), rect(92,100,72,w,rx=w/2), band(128,148,72,w,14,166,"flat","flat"), barb(128,148,72,w,14,0), barb(128,148,72,w,166,1)]
def B3():
    w=24
    return [ring(128,50,34,12), rect(116,80,w,138), band(128,150,72,w,12,168,"flat","flat"), barb(128,150,72,w,12,0), barb(128,150,72,w,168,1), bar(94,108,162,108,w,"round","round")]
items=[("D1",D1()),("C2",C2()),("B2",B2()),("B3",B3())]
cell=300; svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cell*len(items)} {cell}"><rect width="100%" height="100%" fill="#fff"/>'
for i,(n,sh) in enumerate(items):
    x0,y0,x1,y1=union_bbox(sh); k=200/max(x1-x0,y1-y0); tx=i*cell+cell/2-(x0+(x1-x0)/2)*k; ty=cell/2-(y0+(y1-y0)/2)*k
    svg+=f'<g transform="translate({tx:.1f} {ty:.1f}) scale({k:.3f})" fill="#0b1f1d">'+"".join(s.svg("#0b1f1d") for s in sh)+'</g>'
svg+="</svg>"
open(OUT,"w").write(svg)
