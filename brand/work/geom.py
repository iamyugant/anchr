"""Exact-geometry helpers: every shape is a filled path with explicit arcs. No strokes, no text."""
import math


def f(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s == "-0" else s


def pt(cx, cy, r, a):
    t = math.radians(a)
    return cx + r * math.cos(t), cy + r * math.sin(t)


class Shape:
    def __init__(self, d, bbox, rule=None):
        self.d, self.bbox, self.rule = d, bbox, rule

    def svg(self, fill="currentColor"):
        extra = f' fill-rule="{self.rule}"' if self.rule else ""
        return f'<path d="{self.d}" fill="{fill}"{extra}/>'


def _bbox_pts(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return (min(xs), min(ys), max(xs), max(ys))


def ring(cx, cy, R, r):
    d = (f"M{f(cx+R)} {f(cy)}A{f(R)} {f(R)} 0 1 1 {f(cx-R)} {f(cy)}A{f(R)} {f(R)} 0 1 1 {f(cx+R)} {f(cy)}Z"
         f"M{f(cx+r)} {f(cy)}A{f(r)} {f(r)} 0 1 0 {f(cx-r)} {f(cy)}A{f(r)} {f(r)} 0 1 0 {f(cx+r)} {f(cy)}Z")
    return Shape(d, (cx - R, cy - R, cx + R, cy + R), "evenodd")


def disc(cx, cy, R):
    d = f"M{f(cx+R)} {f(cy)}A{f(R)} {f(R)} 0 1 1 {f(cx-R)} {f(cy)}A{f(R)} {f(R)} 0 1 1 {f(cx+R)} {f(cy)}Z"
    return Shape(d, (cx - R, cy - R, cx + R, cy + R))


def rect(x, y, w, h, rx=0):
    if rx <= 0:
        d = f"M{f(x)} {f(y)}H{f(x+w)}V{f(y+h)}H{f(x)}Z"
    else:
        d = (f"M{f(x+rx)} {f(y)}H{f(x+w-rx)}A{f(rx)} {f(rx)} 0 0 1 {f(x+w)} {f(y+rx)}V{f(y+h-rx)}"
             f"A{f(rx)} {f(rx)} 0 0 1 {f(x+w-rx)} {f(y+h)}H{f(x+rx)}A{f(rx)} {f(rx)} 0 0 1 {f(x)} {f(y+h-rx)}"
             f"V{f(y+rx)}A{f(rx)} {f(rx)} 0 0 1 {f(x+rx)} {f(y)}Z")
    return Shape(d, (x, y, x + w, y + h))


def band(cx, cy, rc, w, a0, a1, cap0="flat", cap1="flat"):
    """Annular sector of centre-line radius rc and width w, sweeping clockwise (screen) from a0 to a1 degrees."""
    ro, ri = rc + w / 2, rc - w / 2
    large = 1 if (a1 - a0) % 360 > 180 else 0
    o0, o1 = pt(cx, cy, ro, a0), pt(cx, cy, ro, a1)
    i0, i1 = pt(cx, cy, ri, a0), pt(cx, cy, ri, a1)
    d = f"M{f(o0[0])} {f(o0[1])}A{f(ro)} {f(ro)} 0 {large} 1 {f(o1[0])} {f(o1[1])}"
    d += (f"A{f(w/2)} {f(w/2)} 0 0 1 {f(i1[0])} {f(i1[1])}" if cap1 == "round" else f"L{f(i1[0])} {f(i1[1])}")
    d += f"A{f(ri)} {f(ri)} 0 {large} 0 {f(i0[0])} {f(i0[1])}"
    d += (f"A{f(w/2)} {f(w/2)} 0 0 1 {f(o0[0])} {f(o0[1])}" if cap0 == "round" else f"L{f(o0[0])} {f(o0[1])}")
    d += "Z"
    pts = []
    n = max(8, int(abs(a1 - a0) / 5))
    for k in range(n + 1):
        a = a0 + (a1 - a0) * k / n
        pts += [pt(cx, cy, ro, a), pt(cx, cy, ri, a)]
    if cap0 == "round":
        pts.append(pt(*pt(cx, cy, rc, a0), w / 2, a0 - 90))
        pts.append(pt(*pt(cx, cy, rc, a0), w / 2, a0 - 180 + 0))
    if cap1 == "round":
        pts.append(pt(*pt(cx, cy, rc, a1), w / 2, a1 + 90))
        pts.append(pt(*pt(cx, cy, rc, a1), w / 2, a1))
    return Shape(d, _bbox_pts(pts))


def poly(points):
    d = "M" + "L".join(f"{f(x)} {f(y)}" for x, y in points) + "Z"
    return Shape(d, _bbox_pts(points))


def union_bbox(shapes):
    b = [s.bbox for s in shapes]
    return (min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b))


def compose(shapes, size=256, fit=None, title="", fill="currentColor", center="bbox"):
    """Scale to `fit` px on the longest side and centre in a size x size viewBox."""
    x0, y0, x1, y1 = union_bbox(shapes)
    w, h = x1 - x0, y1 - y0
    fit = fit or size * 0.8
    k = fit / max(w, h)
    tx = size / 2 - (x0 + w / 2) * k
    ty = size / 2 - (y0 + h / 2) * k
    body = "".join(s.svg(fill) for s in shapes)
    t = f"<title>{title}</title>" if title else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="{title}">'
            f'{t}<g transform="translate({f(tx)} {f(ty)}) scale({f(k)})">{body}</g></svg>')


def raw_svg(shapes, pad=0, title="", fill="currentColor", height=256):
    """Tight-cropped SVG whose viewBox height is `height`; used for lockups."""
    x0, y0, x1, y1 = union_bbox(shapes)
    w, h = x1 - x0, y1 - y0
    k = height / (h + 2 * pad)
    body = "".join(s.svg(fill) for s in shapes)
    vbw = (w + 2 * pad) * k
    t = f"<title>{title}</title>" if title else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(vbw)} {f(height)}" role="img" aria-label="{title}">'
            f'{t}<g transform="translate({f((pad - x0) * k)} {f((pad - y0) * k)}) scale({f(k)})">{body}</g></svg>')


def translate(shape_list, dx, dy):
    """Return shifted copies (re-parse not needed: we rebuild by transform wrapper)."""
    out = []
    for s in shape_list:
        out.append(Shifted(s, dx, dy))
    return out


class Shifted(Shape):
    def __init__(self, s, dx, dy):
        self.s, self.dx, self.dy = s, dx, dy
        b = s.bbox
        self.bbox = (b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy)
        self.rule = s.rule
        self.d = s.d

    def svg(self, fill="currentColor"):
        extra = f' fill-rule="{self.rule}"' if self.rule else ""
        return f'<path transform="translate({f(self.dx)} {f(self.dy)})" d="{self.d}" fill="{fill}"{extra}/>'


def bar(x0, y0, x1, y1, w, cap0="round", cap1="round"):
    """Straight stroke from (x0,y0) to (x1,y1) as a filled path with optional round caps."""
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    h = w / 2
    a = (x0 + nx * h, y0 + ny * h); b = (x1 + nx * h, y1 + ny * h)
    c = (x1 - nx * h, y1 - ny * h); d = (x0 - nx * h, y0 - ny * h)
    p = f"M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}"
    p += f"A{f(h)} {f(h)} 0 0 1 {f(c[0])} {f(c[1])}" if cap1 == "round" else f"L{f(c[0])} {f(c[1])}"
    p += f"L{f(d[0])} {f(d[1])}"
    p += f"A{f(h)} {f(h)} 0 0 1 {f(a[0])} {f(a[1])}" if cap0 == "round" else f"L{f(a[0])} {f(a[1])}"
    p += "Z"
    pts = [a, b, c, d, (x0 - ux * h, y0 - uy * h), (x1 + ux * h, y1 + uy * h)]
    return Shape(p, _bbox_pts(pts))


def barb(cx, cy, rc, w, a, end, spread=1.0, length=1.55):
    """Arrowhead fluke at angle a of an arc; end=1 continues the clockwise tangent, end=0 the reverse."""
    P = pt(cx, cy, rc, a)
    t = (-math.sin(math.radians(a)), math.cos(math.radians(a)))
    if end == 0:
        t = (-t[0], -t[1])
    n = (math.cos(math.radians(a)), math.sin(math.radians(a)))
    hw = w * spread
    A = (P[0] + n[0] * hw, P[1] + n[1] * hw)
    B = (P[0] - n[0] * hw, P[1] - n[1] * hw)
    T = (P[0] + t[0] * w * length + n[0] * w * 0.15, P[1] + t[1] * w * length + n[1] * w * 0.15)
    return poly([A, T, B])
