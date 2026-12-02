import os, sys
from geom import *
from concepts import wordmark

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
FIR, FJORD, BONE, CELADON, PAPER, WHITE, BLACK = "#17353A", "#50808E", "#DDD8C4", "#A3C9A8", "#F5F2E8", "#FFFFFF", "#000000"
W = 24

def symbol():
    coin = disc(128, 52, 34)
    body = [rect(116, 80, W, 138), rect(92, 100, 72, W, rx=W / 2), band(128, 148, 72, W, 15, 165),
            barb(128, 148, 72, W, 15, 0, 0.85, 1.25), barb(128, 148, 72, W, 165, 1, 0.85, 1.25)]
    return coin, body

def sym_svg(coin_fill, body_fill):
    coin, body = symbol()
    return coin.svg(coin_fill) + "".join(s.svg(body_fill) for s in body), union_bbox([coin] + body)

def square(coin_fill, body_fill, bg=None, size=256, fit=0.74, rx=None, title="Anchr symbol"):
    g, (x0, y0, x1, y1) = sym_svg(coin_fill, body_fill)
    k = size * fit / max(x1 - x0, y1 - y0)
    tx, ty = size / 2 - (x0 + x1) / 2 * k, size / 2 - (y0 + y1) / 2 * k - size * 0.01
    bgs = f'<rect width="{size}" height="{size}" rx="{f(rx)}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="{title}"><title>{title}</title>'
            f'{bgs}<g transform="translate({f(tx)} {f(ty)}) scale({f(k)})">{g}</g></svg>')

def horizontal(coin_fill, body_fill, wm_fill, title="Anchr logo", xh=100.0, s=19.0, ratio=2.1, gap=0.5):
    wm = wordmark(xh, s)
    g, (sx0, sy0, sx1, sy1) = sym_svg(coin_fill, body_fill)
    k = xh * ratio / (sy1 - sy0)
    cy = -xh / 2 - xh * 0.02
    ty = cy - (sy1 - sy0) * k / 2 - sy0 * k
    tx = -sx0 * k
    wx0, wy0, wx1, wy1 = union_bbox(wm)
    wm_tx = (sx1 - sx0) * k + gap * xh - wx0
    P = 0.04 * xh
    miny = min(ty + sy0 * k, wy0) - P; maxy = max(ty + sy1 * k, wy1) + P; maxx = wm_tx + wx1 + 2 * P
    sc = 256 / (maxy - miny)
    body = (f'<g transform="translate({f(tx)} {f(ty)}) scale({f(k)})">{g}</g><g transform="translate({f(wm_tx)} 0)">'
            + "".join(p.svg(wm_fill) for p in wm) + "</g>")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(maxx*sc)} 256" role="img" aria-label="{title}"><title>{title}</title>'
            f'<g transform="scale({f(sc)}) translate({f(P)} {f(-miny)})">{body}</g></svg>')

def stacked(coin_fill, body_fill, wm_fill, title="Anchr logo", xh=100.0, s=19.0, ratio=3.0, gap=0.55):
    wm = wordmark(xh, s)
    g, (sx0, sy0, sx1, sy1) = sym_svg(coin_fill, body_fill)
    wx0, wy0, wx1, wy1 = union_bbox(wm)
    ww = wx1 - wx0
    k = xh * ratio / (sy1 - sy0)
    sw, sh = (sx1 - sx0) * k, (sy1 - sy0) * k
    Wd = max(ww, sw)
    sym_tx = (Wd - sw) / 2 - sx0 * k
    sym_ty = -sy0 * k
    wm_ty = sh + gap * xh - wy0
    P = 0.07 * xh
    H = wm_ty + wy1 + 2 * P
    Wd = Wd + 2 * P
    sc = 256 / H
    body = (f'<g transform="translate({f(sym_tx)} {f(sym_ty)}) scale({f(k)})">{g}</g>'
            f'<g transform="translate({f((Wd - ww) / 2 - wx0)} {f(wm_ty)})">' + "".join(p.svg(wm_fill) for p in wm) + "</g>")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(Wd*sc)} 256" role="img" aria-label="{title}"><title>{title}</title>'
            f'<g transform="scale({f(sc)}) translate({f(P)} {f(P)})">{body}</g></svg>')

def wordmark_svg(fill, title="anchr"):
    return raw_svg(wordmark(), pad=0, title=title, fill=fill)

files = {
  "anchr-symbol-color.svg": square(FJORD, FIR, fit=0.8),
  "anchr-symbol-black.svg": square(BLACK, BLACK, fit=0.8),
  "anchr-symbol-white.svg": square(WHITE, WHITE, fit=0.8),
  "anchr-horizontal-color.svg": horizontal(FJORD, FIR, FIR),
  "anchr-horizontal-black.svg": horizontal(BLACK, BLACK, BLACK),
  "anchr-horizontal-white.svg": horizontal(WHITE, WHITE, WHITE),
  "anchr-horizontal-reversed.svg": horizontal(CELADON, BONE, BONE),
  "anchr-stacked-color.svg": stacked(FJORD, FIR, FIR),
  "anchr-stacked-reversed.svg": stacked(CELADON, BONE, BONE),
  "anchr-stacked-black.svg": stacked(BLACK, BLACK, BLACK),
  "anchr-stacked-white.svg": stacked(WHITE, WHITE, WHITE),
  "anchr-wordmark-color.svg": wordmark_svg(FIR),
  "anchr-wordmark-reversed.svg": wordmark_svg(BONE),
  "anchr-app-icon.svg": square(CELADON, BONE, bg=FIR, rx=57.6, fit=0.62, title="Anchr app icon"),
  "anchr-app-icon-light.svg": square(FJORD, FIR, bg=BONE, rx=57.6, fit=0.62, title="Anchr app icon, light"),
}
for n, s_ in files.items():
    open(f"{OUT}/{n}", "w").write(s_)
print(len(files), "files")
