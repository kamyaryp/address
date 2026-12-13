#!/usr/bin/env python3
"""Build the single-file prototype.

    python3 src/build.py            -> writes ../index.html (the file GitHub Pages / doclib serve)
    python3 src/build.py out.html   -> writes somewhere else (e.g. a scratch copy for tests)

Everything is inlined: font, status-bar icons, favicon + touch icons + manifest, the icon set,
app.js, and the whole Digikala Jet home page (packed by tools/vendor_home.py into one string).
"""
import base64, json, os, subprocess, sys, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(HERE, *a)
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HERE, '..', 'index.html')

b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
s = open(P('src.html'), encoding='utf-8').read()
s = s.replace('__FONT__', b64(P('assets', 'dk.woff2'))).replace('__STATUS__', b64(P('assets', 'statusbar__icons.svg')))

# the embedded home page (srcdoc iframe) — rebuilt from vendor/jet-home every time
os.makedirs(P('.cache'), exist_ok=True)
subprocess.run([sys.executable, P('tools', 'vendor_home.py'), P('vendor', 'jet-home'), P('.cache', 'home_embed.html')], check=True, stdout=subprocess.DEVNULL)
home = json.dumps(open(P('.cache', 'home_embed.html'), encoding='utf-8').read()).replace('</', '<\\/')
# the home's «تحویل به …؟» card (home/ask.js + ask.css) goes inside HOME_BRIDGE, a JS template string in app.js
ask_css = json.dumps(open(P('home', 'ask.css'), encoding='utf-8').read(), ensure_ascii=False)
ask_js = open(P('home', 'ask.js'), encoding='utf-8').read().replace('__ASK_CSS__', ask_css)
ask_js = ask_js.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${').replace('</', '<\\/')
app = open(P('app.js'), encoding='utf-8').read()
assert app.count('__ASK__') == 1
js = (open(P('figicons', 'fig_icons.js'), encoding='utf-8').read() + app.replace('__ASK__', ask_js)).replace('__HOME__', home)
js = js.replace('__HOMEMAP__', 'data:image/jpeg;base64,' + b64(P('assets', 'home_map.jpg')))   # map backdrop of the home's «تحویل به …؟» card

fav = 'data:image/svg+xml,' + urllib.parse.quote(open(P('assets', 'fav.svg'), encoding='utf-8').read().strip())
png = lambda f: 'data:image/png;base64,' + b64(P('assets', f))
man = {'name': 'Address Flow', 'short_name': 'Address Flow', 'display': 'standalone', 'background_color': '#000000', 'theme_color': '#000000',
       'icons': [{'src': png('icon192.png'), 'sizes': '192x192', 'type': 'image/png'}, {'src': png('icon512.png'), 'sizes': '512x512', 'type': 'image/png'}]}
s = s.replace('__FAV_SVG__', fav).replace('__ICON192__', png('icon192.png')).replace('__ICON180__', png('apple180.png'))
s = s.replace('__MANIFEST__', 'data:application/manifest+json,' + urllib.parse.quote(json.dumps(man, separators=(',', ':'))))
s = s.replace('__JS__', js)
open(OUT, 'w', encoding='utf-8').write(s)
print(f'{OUT}  {len(s):,} chars')
