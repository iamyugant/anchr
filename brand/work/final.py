import os, sys
from geom import *
from concepts import wordmark, lockup_svg
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
W = 24

def coin_anchor():
    return [disc(128, 52, 34), rect(116, 80, W, 138), rect(92, 100, 72, W, rx=W / 2),
            band(128, 148, 72, W, 14, 166), barb(128, 148, 72, W, 14, 0, 0.95, 1.4), barb(128, 148, 72, W, 166, 1, 0.95, 1.4)]

def keel():
    return [ring(128, 50, 34, 12), rect(116, 80, W, 138), rect(94, 100, 68, W, rx=W / 2),
            band(128, 150, 72, W, 12, 168), barb(128, 150, 72, W, 12, 0, 0.95, 1.4), barb(128, 150, 72, W, 168, 1, 0.95, 1.4)]

def coin_cradle():
    return [disc(128, 62, 40), rect(116, 96, W, 118), band(128, 148, 70, W, 14, 166),
            barb(128, 148, 70, W, 14, 0, 0.95, 1.4), barb(128, 148, 70, W, 166, 1, 0.95, 1.4)]

SY = {"a-coin-anchor": coin_anchor, "b-keel": keel, "c-coin-cradle": coin_cradle}
for n, fn in SY.items():
    sh = fn()
    open(f"{OUT}/{n}-symbol.svg", "w").write(compose(sh, title="Anchr symbol", fill="#000"))
    open(f"{OUT}/{n}-lockup.svg", "w").write(lockup_svg(sh, "Anchr logo").replace("currentColor", "#000"))
