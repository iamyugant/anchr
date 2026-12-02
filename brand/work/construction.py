import sys
from geom import *
# Construction diagram: the symbol in tint, with the circles/axes that define it.
W = 24
coin = disc(128, 52, 34)
body = [rect(116, 80, W, 138), rect(92, 100, 72, W, rx=W / 2), band(128, 148, 72, W, 15, 165),
        barb(128, 148, 72, W, 15, 0, 0.85, 1.25), barb(128, 148, 72, W, 165, 1, 0.85, 1.25)]
g = '<g fill="#17353A">' + "".join(s.svg("#17353A") for s in body) + '</g><g>' + coin.svg("#50808E") + '</g>'
guides = '''<g fill="none" stroke="#50808E" stroke-width="1" stroke-dasharray="4 3" opacity=".9">
<line x1="128" y1="6" x2="128" y2="246"/>
<circle cx="128" cy="52" r="46"/><circle cx="128" cy="148" r="72"/><circle cx="128" cy="148" r="96"/>
<line x1="40" y1="112" x2="216" y2="112"/><line x1="40" y1="148" x2="216" y2="148"/>
<line x1="128" y1="148" x2="%s" y2="%s"/><line x1="128" y1="148" x2="%s" y2="%s"/></g>
<g fill="#50808E"><circle cx="128" cy="52" r="2.5"/><circle cx="128" cy="148" r="2.5"/></g>''' % (f(pt(128,148,96,15)[0]), f(pt(128,148,96,15)[1]), f(pt(128,148,96,165)[0]), f(pt(128,148,96,165)[1]))
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="Construction of the Anchr symbol: a 68-unit coin, a 24-unit shank and stock, and an arc of radius 72 swept from 15 to 165 degrees"><rect width="256" height="256" fill="#F5F2E8"/>{guides}{g}</svg>'
open(sys.argv[1], "w").write(svg)
