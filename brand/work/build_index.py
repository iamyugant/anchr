"""Builds brand/index.html. Every contrast ratio on the page is computed here, never typed."""
import sys


def lum(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def rating(x):
    if x >= 7: return "AAA", "ok"
    if x >= 4.5: return "AA", "ok"
    if x >= 3: return "Large text and graphics only", "warn"
    return "Decorative only", "bad"


def rgb(h):
    h = h.lstrip("#")
    return ", ".join(str(int(h[i:i + 2], 16)) for i in (0, 2, 4))


C = dict(fjorddeep="#365E68", bonesoft="#E9E5D6", celadonsoft="#DCE6D5", inkmuted="#4A5F62", inksubtle="#566A6D", line="#D9D4BE", success="#1F6B3A", danger="#A32323", bone="#DDD8C4", celadon="#A3C9A8", sage="#84B59F", lagoon="#69A297", fjord="#50808E",
         fir="#17353A", paper="#F5F2E8", ink="#0E1F21", white="#FFFFFF")

SOURCE = [("Bone", "bone", "Warm neutral surface", "Elegant Greens"),
          ("Celadon", "celadon", "Highlight on dark, the coin on dark", "Elegant Greens"),
          ("Sage", "sage", "Illustration, chart series", "Elegant Greens"),
          ("Lagoon", "lagoon", "Illustration, chart series, tints", "Elegant Greens"),
          ("Fjord", "fjord", "The coin, accents, large-text links", "Elegant Greens (Air Force Blue)")]
DERIVED = [("Deep Fir", "fir", "The anchor, text, dark surfaces", "Derived"),
           ("Paper", "paper", "Page background", "Derived"),
           ("Ink", "ink", "Body text", "Derived")]


def swatch(name, key, role, src):
    h = C[key]
    fg = C["fir"] if lum(h) > 0.3 else C["bone"]
    return (f'<div class="sw"><div class="chip" style="background:{h}" role="img" aria-label="{name} swatch"></div>'
            f'<div class="meta"><b>{name}</b><code>{h}</code><i>{role}</i><span>RGB {rgb(h)}</span><span>{src}</span></div></div>')


INTERFACE = [("Fjord Deep", "fjorddeep", "Gradient end under light text", "Derived: Fir 45% + Fjord 55%"),
             ("Bone Soft", "bonesoft", "Quiet fills, pressed states", "Derived: Bone 50% on Paper"),
             ("Celadon Soft", "celadonsoft", "Tinted surfaces", "Derived: Celadon 30% on Paper"),
             ("Ink Muted", "inkmuted", "Secondary text, placeholders", "Derived"),
             ("Ink Subtle", "inksubtle", "Tertiary text", "Derived"),
             ("Line", "line", "Borders and dividers", "Derived"),
             ("Success", "success", "Confirmations, deposits", "Derived"),
             ("Danger", "danger", "Errors, sign out", "Derived")]

PAIRS = [("fir", "paper", "Body text on the page"), ("fir", "bone", "Text on a Bone panel"),
         ("bone", "fir", "Text on dark"), ("celadon", "fir", "Highlight on dark"),
         ("sage", "fir", "Chart label on dark"), ("lagoon", "fir", "Secondary on dark"),
         ("fjord", "paper", "Coin and accent on paper"), ("white", "fjord", "Label on a Fjord surface"),
         ("fjord", "white", "Link on white")]


def pair(fgk, bgk, label):
    fgc, bgc = C[fgk], C[bgk]
    x = cr(fgc, bgc)
    txt, cls = rating(x)
    return (f'<div class="pair"><div class="demo" style="background:{bgc};color:{fgc}">Aa</div>'
            f'<div class="pm"><b>{label}</b><span class="mono">{fgc} on {bgc}</span>'
            f'<span class="badge {cls}">{x:.2f}:1 · {txt}</span></div></div>')


HTML = open(sys.argv[1]).read()
HTML = HTML.replace("{{SOURCE}}", "".join(swatch(*s) for s in SOURCE))
HTML = HTML.replace("{{DERIVED}}", "".join(swatch(*s) for s in DERIVED))
HTML = HTML.replace("{{INTERFACE}}", "".join(swatch(*s) for s in INTERFACE))
HTML = HTML.replace("{{PAIRS}}", "".join(pair(*p) for p in PAIRS))
open(sys.argv[2], "w").write(HTML)
print("built", len(HTML), "bytes")
