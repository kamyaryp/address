#!/usr/bin/env python3
"""Generate a soft Yalda pattern for the 360x214 'services' frame.

Motifs: pomegranate, watermelon wedge, pomegranate arils, pistachio,
crescent (longest night), sparkles, dots. Outline style, one rose colour.
Opacity fades to zero above the chips row (chips start at y=118), so the
search field and chips sit on the clean gradient.
Everything is expanded into plain <g transform> (no <use>/<mask>) so it
pastes cleanly into Figma.
"""
import sys, os

W, H = 360, 214
COLOR = "#E0284A"
A = 0.17               # opacity at the top
FADE_FROM, FADE_TO = 62, 112   # full -> zero (chips top = 118)
SW = 1.3               # stroke width in 24px motif units

S = f'fill="none" stroke="{COLOR}" stroke-width="{SW}" stroke-linecap="round" stroke-linejoin="round"'
F = f'fill="{COLOR}"'

MOTIF = {
    "pom": f'''<path {S} d="M10 8.5C6.7 9.3 4.6 12 4.6 15.2c0 3.9 3.3 6.9 7.4 6.9s7.4-3 7.4-6.9c0-3.2-2.1-5.9-5.4-6.7"/>
<path {S} d="M10 8.6V7.1L8.6 4.4l2.1 1L12 3.4l1.3 2 2.1-1L14 7.1v1.5"/>
<path {S} d="M7.7 14.6c.4-1.5 1.4-2.6 2.9-3.1"/>''',
    "half": f'''<circle {S} cx="12" cy="12" r="7.6"/>
<circle {S} cx="12" cy="12" r="5.4" stroke-dasharray="0.1 2.4"/>
''' + "\n".join(f'<circle {F} cx="{x}" cy="{y}" r="1.05"/>' for x, y in
                [(12, 9.4), (9.6, 12.4), (14.4, 12.4), (12, 14.8), (10.2, 10.2), (13.8, 10.2)]),
    "candle": f'''<rect {S} x="9.4" y="11" width="5.2" height="9.6" rx="1"/>
<path {S} d="M9.4 13.2c.9.7 1.5.7 2.3 0"/>
<path {S} d="M12 11V9.6"/>
<path {F} d="M12 3.6c1.5 1.7 2.2 2.8 2.2 3.7a2.2 2.2 0 0 1-4.4 0c0-.9.7-2 2.2-3.7z"/>''',
    "melon": f'''<path {S} d="M12 3.8 3.6 18.2c5.3 2.7 11.5 2.7 16.8 0z"/>
<path {S} d="M5.6 16.4c4.1 1.8 8.7 1.8 12.8 0"/>
<ellipse {F} cx="12" cy="10.2" rx=".75" ry="1.05"/>
<ellipse {F} cx="9.6" cy="13.6" rx=".75" ry="1.05" transform="rotate(-18 9.6 13.6)"/>
<ellipse {F} cx="14.4" cy="13.6" rx=".75" ry="1.05" transform="rotate(18 14.4 13.6)"/>''',
    "seeds": "\n".join(
        f'<path {F} transform="translate({x} {y}) rotate({r})" d="M0-3.1c1.5 1.4 2.3 2.5 2.3 3.5a2.3 2.3 0 0 1-4.6 0c0-1 .8-2.1 2.3-3.5z"/>'
        for x, y, r in [(9, 10, -25), (15, 11.5, 20), (11.5, 16.5, 160)]),
    "pist": f'''<path {S} d="M6.6 16.2c-1.7-3.4.1-8.2 4.1-9.8 4-1.6 7.7.6 8.2 4.3.5 3.7-2.4 7.3-6.4 8-2.6.5-4.8-.4-5.9-2.5z"/>
<path {S} d="M9.2 15.4c1.3-2.7 3.8-4.6 6.8-5.4"/>''',
    "moon": f'<path {S} d="M14.6 4.6a7.6 7.6 0 1 0 4.8 12.6 6 6 0 0 1-4.8-12.6z"/>',
    "spark": f'<path {F} d="M12 6.8c.4 2.8 2.4 4.8 5.2 5.2-2.8.4-4.8 2.4-5.2 5.2-.4-2.8-2.4-4.8-5.2-5.2 2.8-.4 4.8-2.4 5.2-5.2z"/>',
    "dot": f'<circle {F} cx="12" cy="12" r="1.15"/>',
}

# (motif, centre x, centre y, scale, rotation)
PLACE = [
    ("pom",   30,  22, 1.20, -12),
    ("melon", 96,  56, 1.05,  16),
    ("candle",150, 20, 1.00,  -8),
    ("pom",  214,  50, 1.05,  10),
    ("melon",284,  18, 1.15, -20),
    ("half", 340,  58, 0.95,   0),
    ("moon",  52,  80, 0.90, -10),
    ("seeds",168,  80, 0.95,  12),
    ("seeds",250,  -2, 0.85, -30),
    ("seeds", 94,   2, 0.80,  40),
    ("moon", 300,  84, 0.80,  20),
    # small sparkles / dots between motifs
    ("spark",128,  38, 0.62,   0),
    ("spark",250,  32, 0.50,   0),
    ("spark", 64,  48, 0.48,   0),
    ("spark",346,  22, 0.55,   0),
    ("spark",186,  40, 0.42,   0),
    ("spark",120,  92, 0.45,   0),
    ("spark",230,  94, 0.42,   0),
    ("dot",   10,  56, 1.0,    0),
    ("dot",  178,  58, 1.0,    0),
    ("dot",  316,  50, 1.0,    0),
    ("dot",  262,  70, 0.9,    0),
    ("dot",  140,  66, 0.9,    0),
    ("dot",   16,  98, 0.9,    0),
    ("dot",  354, 100, 0.9,    0),
    ("dot",   70,   8, 0.9,    0),
    ("dot",  222,  10, 0.9,    0),
]


def alpha(y):
    if y <= FADE_FROM:
        return A
    if y >= FADE_TO:
        return 0
    t = (FADE_TO - y) / (FADE_TO - FADE_FROM)
    return A * (t * t * (3 - 2 * t))   # smoothstep


def pattern_group():
    out = []
    for name, x, y, s, r in PLACE:
        a = alpha(y)
        if a <= 0.005:
            continue
        out.append(
            f'<g opacity="{a:.3f}" transform="translate({x} {y}) rotate({r}) scale({s}) translate(-12 -12)">\n'
            f'{MOTIF[name]}\n</g>')
    return "\n".join(out)


def pattern_svg():
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none">\n'
            f'<g id="yalda-pattern">\n{pattern_group()}\n</g>\n</svg>\n')


def preview_svg(scale=3):
    chips = [(296, 48), (218.9, 69.1), (141.8, 69.1), (64.7, 69.1), (-12.4, 69.1)]
    ch = "\n".join(
        f'<rect x="{x}" y="118.3" width="{w}" height="30" rx="8" fill="{"#000" if i == 0 else "#fff"}" stroke="#EAE6E7"/>'
        for i, (x, w) in enumerate(chips))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*scale}" height="{H*scale}" viewBox="0 0 {W} {H}">\n'
            '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">'
            '<stop offset="0" stop-color="#FEE5EA"/><stop offset=".5" stop-color="#FEF2F4"/><stop offset="1" stop-color="#FFFEFF"/>'
            '</linearGradient></defs>\n'
            f'<rect width="{W}" height="{H}" fill="url(#bg)"/>\n'
            f'{pattern_group()}\n{ch}\n'
            '<rect x="16" y="162" width="328" height="44" rx="22" fill="#fff" stroke="#EAE6E7"/>\n'
            '</svg>\n')


if __name__ == "__main__":
    out_dir = sys.argv[1]
    prev_dir = sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    open(os.path.join(out_dir, "yalda-pattern.svg"), "w").write(pattern_svg())
    open(os.path.join(prev_dir, "preview.svg"), "w").write(preview_svg())
