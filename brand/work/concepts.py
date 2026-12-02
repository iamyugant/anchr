import os, sys
from geom import *

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(OUT, exist_ok=True)


# ---------------------------------------------------------------- wordmark "anchr"
def wordmark(xh=100.0, s=19.0, asc=1.42):
    """Monoline geometric lowercase built from the same ring/band/rect primitives. Baseline y=0, x-height up (negative y)."""
    R = xh / 2
    shapes, x = [], 0.0

    def glyph_a(x0):
        return [ring(x0 + R, -R, R, R - s), rect(x0 + 2 * R - s, -xh, s, xh)], 2 * R

    def arch(x0, W, top):
        rc = (W - s) / 2
        cy = top + s / 2 + rc
        sh = [band(x0 + W / 2, cy, rc, s, 180, 360), rect(x0 + W - s, cy - 3, s, -cy + 3)]
        return sh

    def glyph_n(x0):
        W = 0.84 * xh
        return [rect(x0, -xh, s, xh)] + arch(x0, W, -xh), W

    def glyph_h(x0):
        W = 0.84 * xh
        return [rect(x0, -xh * asc, s, xh * asc)] + arch(x0, W, -xh), W

    def glyph_c(x0):
        return [band(x0 + R, -R, R - s / 2, s, 38, 322)], 2 * R * 0.97

    def glyph_r(x0):
        W = 0.6 * xh
        rc = (W - s) / 2 + 0.0
        cx = x0 + s / 2 + rc
        cy = -xh + s / 2 + rc
        return [rect(x0, -xh, s, xh), band(cx, cy, rc, s, 180, 300)], W * 0.92

    seq = [(glyph_a, 0.17), (glyph_n, 0.16), (glyph_c, 0.10), (glyph_h, 0.17), (glyph_r, 0)]
    for fn, gap in seq:
        g, w = fn(x)
        shapes += g
        x += w + gap * xh
    return shapes


# ---------------------------------------------------------------- symbols
def sym_A():
    """Cradle-a: a lowercase 'a' whose bowl is a coin held in an anchor's cradle (letterform + pictorial)."""
    w = 26
    bowl = ring(96, 92, 62, 62 - w)
    stem = rect(132, 30, w, 130.5)
    cradle = band(95, 160, 50, w, 0, 180, cap0="flat", cap1="round")
    return [bowl, stem, cradle]


def sym_B():
    """Keel: refined classic anchor; coin ring, short stock, shank, wide fluke arc."""
    w = 22
    return [ring(128, 50, 34, 34 - w), rect(117, 80, w, 138), rect(90, 98, 76, w, rx=w / 2),
            band(128, 148, 70, w, 15, 165, cap0="round", cap1="round")]


def sym_C():
    """Cradle: a solid coin held in an anchor-arc. Anchor minus the shank."""
    return [disc(128, 96, 44), band(128, 104, 74, 26, 20, 160, cap0="round", cap1="round")]


SYMBOLS = {"a-cradle-a": sym_A, "b-keel": sym_B, "c-cradle": sym_C}


def lockup_svg(sym, title, k_ratio=2.05, gap=0.55, dy=0.0, xh=100.0, s=19.0):
    wm = wordmark(xh, s)
    sx0, sy0, sx1, sy1 = union_bbox(sym)
    sh, sw = sy1 - sy0, sx1 - sx0
    k = (xh * k_ratio) / sh
    wx0, wy0, wx1, wy1 = union_bbox(wm)
    sym_w, sym_h = sw * k, sh * k
    # vertically centre the symbol on the wordmark x-height band
    cy_target = -xh / 2 + dy * xh
    sym_ty = cy_target - sym_h / 2 - sy0 * k
    sym_tx = -sx0 * k
    wm_tx = sym_w + gap * xh - wx0
    body = (f'<g transform="translate({f(sym_tx)} {f(sym_ty)}) scale({f(k)})">' + "".join(p.svg() for p in sym) + "</g>"
            f'<g transform="translate({f(wm_tx)} 0)">' + "".join(p.svg() for p in wm) + "</g>")
    minx, maxx = 0, wm_tx + wx1
    miny = min(sym_ty + sy0 * k, wy0)
    maxy = max(sym_ty + sy1 * k, wy1)
    H = maxy - miny
    sc = 256 / H
    W = (maxx - minx) * sc
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(W)} 256" role="img" aria-label="{title}"><title>{title}</title>'
            f'<g transform="scale({f(sc)}) translate({f(-minx)} {f(-miny)})">{body}</g></svg>')


if __name__ == "__main__":
    for name, fn in SYMBOLS.items():
        sym = fn()
        open(f"{OUT}/{name}-symbol.svg", "w").write(compose(sym, title="Anchr symbol"))
        open(f"{OUT}/{name}-lockup.svg", "w").write(lockup_svg(sym, "Anchr logo"))
    open(f"{OUT}/wordmark.svg", "w").write(raw_svg(wordmark(), pad=10, title="anchr"))
    print("ok", os.listdir(OUT))
