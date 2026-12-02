# Anchr Brand Kit (v2.0)

**Idea:** the anchor is the steadiness, the coin is the money it holds. A coin takes the place of the anchor's ring. One sentence, one shape, no explanation needed.

The visual page for this kit is `brand/index.html`.

## Logo set

All files are in [logo/](logo/) as outlined SVG (no live text, no raster).

| Use | File |
|---|---|
| Primary, light backgrounds | `anchr-horizontal-color.svg` (Deep Fir anchor and wordmark, Fjord coin) |
| Primary, dark backgrounds | `anchr-horizontal-reversed.svg` (Bone anchor and wordmark, Celadon coin) |
| Stacked | `anchr-stacked-color.svg`, `anchr-stacked-reversed.svg` |
| Symbol only | `anchr-symbol-color.svg` |
| On Fjord or photography | `anchr-horizontal-white.svg` (Celadon falls to 2.4:1 on Fjord) |
| One colour | `anchr-*-black.svg`, `anchr-*-white.svg` |
| Wordmark only | `anchr-wordmark-color.svg`, `anchr-wordmark-reversed.svg` |
| App icon | `anchr-app-icon.svg` (dark tile), `anchr-app-icon-light.svg` |

Web and PWA icons (favicon.ico, 16/32/48 PNG, Apple touch icon, 192/512, maskable, manifest, head snippet) are in [icons/](icons/). Paste `icons/head-snippet.html` into the page head.

## Construction

Four shapes at one 24-unit weight on a 256 grid: a 68-unit coin at (128, 52), a shank and rounded stock, and an arc of radius 72 swept from 15 to 165 degrees ending in tapered flukes. The generator is in `work/` (`geom.py`, `kit.py`).

## Colour

Five colours come from the Elegant Greens palette. None is dark enough for text, so three are derived from its hue.

| Colour | HEX | RGB | Role | Source |
|---|---|---|---|---|
| Bone | `#DDD8C4` | 221, 216, 196 | Warm neutral surface | Elegant Greens |
| Celadon | `#A3C9A8` | 163, 201, 168 | Highlight on dark; the coin on dark | Elegant Greens |
| Sage | `#84B59F` | 132, 181, 159 | Illustration, chart series | Elegant Greens |
| Lagoon | `#69A297` | 105, 162, 151 | Illustration, chart series, tints | Elegant Greens |
| Fjord | `#50808E` | 80, 128, 142 | The coin on light; accents; large-text links | Elegant Greens (Air Force Blue) |
| Deep Fir | `#17353A` | 23, 53, 58 | The anchor; text; dark surfaces; primary buttons | Derived |
| Paper | `#F5F2E8` | 245, 242, 232 | Page background | Derived |
| Ink | `#0E1F21` | 14, 31, 33 | Body text | Derived |

Usage: about 60 % Paper and Bone, 30 % Deep Fir, 10 % Fjord and Celadon.

### Measured pairings

| Pair | Use | Contrast | Rating |
|---|---|---|---|
| Deep Fir on Paper | Body text on the page | 11.67:1 | AAA |
| Deep Fir on Bone | Text on a Bone panel | 9.14:1 | AAA |
| Bone on Deep Fir | Text on dark | 9.14:1 | AAA |
| Celadon on Deep Fir | Highlight on dark | 7.14:1 | AAA |
| Sage on Deep Fir | Chart label on dark | 5.66:1 | AA |
| Lagoon on Deep Fir | Secondary on dark | 4.49:1 | large text and graphics only |
| Fjord on Paper | Coin and accent on paper | 3.89:1 | large text and graphics only |
| Fjord on White | Link on white | 4.36:1 | large text and graphics only |
| Celadon on Fjord | Celadon on Fjord | 2.38:1 | decorative only |

- **Deep Fir does the heavy lifting.** Lagoon and Sage need Deep Fir behind them.
- **Fjord is a graphic and large-text colour.** It is 3.9:1 on Paper and 4.4:1 on white. Never set body copy in Celadon, Sage, Lagoon or Fjord on a light background.
- On a Fjord surface, use the all-white logo. Celadon on Fjord is decorative only.

## Typography

The wordmark is custom-built lowercase "anchr": a monoline geometric construction from circles, stems and arches that shares the symbol's weight. Do not retype it in a font. Interface and body use Inter (as in the app); headlines use Manrope.

## Clear space and minimum size

- **Clear space:** one coin diameter, about a third of the symbol's height, on every side.
- **Minimum size:** symbol 16 px digital / 8 mm print. Horizontal logo 96 px wide / 25 mm print. Below that, use the symbol alone.

## Do

- Colour logo on Paper, Bone, white or other light surfaces.
- Reversed logo on Deep Fir. All-white on Fjord and on photography.
- One-colour black or white when only one ink is available.

## Don't

- Recolour the anchor or coin outside the palette.
- Put the colour logo on Fjord, Lagoon or Sage.
- Stretch, rotate, outline, shadow or add gradients.
- Retype the wordmark in a font.

## In the app

The palette and logo are applied across the whole app. Colour lives in one place: CSS variables in `src/index.css` (`--c-*` channels), exposed to Tailwind as semantic classes (`bg-fir`, `text-ink-muted`, `border-line`, `bg-bone-soft`, and so on). Components never hard-code hex. The shadcn tokens (`--primary`, `--background`, ...) are mapped to the same palette, in light and dark.

| Role | Token | Value |
|---|---|---|
| Screen background | `paper` | `#F5F2E8` |
| Raised surface (inputs, cards) | `surface` | `#FBFAF5` |
| Quiet fill / pressed | `bone-soft` / `bone` | `#E9E5D6` / `#DDD8C4` |
| Primary action, dark surface | `fir` (`fir-hover`) | `#17353A` (`#102A2E`) |
| Focus ring, accent | `fjord` | `#50808E` |
| Gradient end under light text | `fjord-deep` | `#365E68` |
| Highlight on dark | `celadon` | `#A3C9A8` |
| Tinted surfaces | `celadon-soft` / `celadon-muted` | `#DCE6D5` / `#C8DBC5` |
| Text | `ink` / `ink-soft` / `ink-muted` / `ink-subtle` | `#0E1F21` / `#2F4448` / `#4A5F62` / `#566A6D` |
| Borders | `line` | `#D9D4BE` |
| Success / error | `success` / `danger` | `#1F6B3A` / `#A32323` |

Two things stay outside the palette on purpose: the phone's hardware bezel and the Beeline and Mobiuz logos in the services row, which are not Anchr's to recolour.

## Honest limits

- Not checked for trademark conflicts. Anchors are a crowded space; run a trademark and reverse-image search first.
- The wordmark is built from geometry and not hand-kerned by a type designer. Review spacing at large sizes before print.
- Small-size legibility was checked by eye (64, 32 and 16 px); the fluke tips soften at 16 px.
