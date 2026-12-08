# Packs the Digikala Jet home prototype (bitarafsajad/dk-prototyping/jet-home, already built) into ONE html string:
# CSS + JS inline, every assets/* file as a data: URI, JS chunks loaded as blob: modules.
import re, json, base64, os, sys
SRC = sys.argv[1]; OUT = sys.argv[2]
idx = open(os.path.join(SRC, 'index.html'), encoding='utf8').read()
css = re.search(r'<style>(.*?)</style>', idx, re.S).group(1)
mime = {'.webp':'image/webp','.png':'image/png','.gif':'image/gif','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml'}
cache = {}
def data_uri(name):
    if name not in cache:
        p = os.path.join(SRC, 'assets', name); ext = os.path.splitext(name)[1]
        cache[name] = 'data:%s;base64,%s' % (mime.get(ext, 'application/octet-stream'), base64.b64encode(open(p, 'rb').read()).decode())
    return cache[name]
def inline_assets(s):
    return re.sub(r'(?:\./)?assets/([A-Za-z0-9_.-]+\.(?:webp|png|gif|jpg|woff2|json|svg))', lambda m: data_uri(m.group(1)), s)
main = open(os.path.join(SRC, re.search(r'src="(index-[A-Z0-9]+\.js)"', idx).group(1)), encoding='utf8').read()
chunks = {f: open(os.path.join(SRC, 'assets', f), encoding='utf8').read() for f in sorted(os.listdir(os.path.join(SRC, 'assets'))) if f.startswith('chunk-') and f.endswith('.js')}
C = {'main': inline_assets(main), **{k: inline_assets(v) for k, v in chunks.items()}}
loader = r"""
(function () {
  var C = __C__;
  var mk = function (s) { return URL.createObjectURL(new Blob([s], { type: 'text/javascript' })); };
  // leaf chunks first (they only import the tiny helper chunk), then the main bundle
  var names = Object.keys(C).filter(function (k) { return k !== 'main'; });
  var url = {};
  var fix = function (s) { Object.keys(url).forEach(function (k) { s = s.split('./assets/' + k).join(url[k]).split('./' + k).join(url[k]); }); return s; };
  var helper = names.filter(function (k) { return !/import|from"/.test(C[k]); });
  helper.forEach(function (k) { url[k] = mk(C[k]); });
  names.filter(function (k) { return helper.indexOf(k) < 0; }).forEach(function (k) { url[k] = mk(fix(C[k])); });
  import(mk(fix(C.main)));
})();
"""
js = loader.replace('__C__', json.dumps(C)).replace('</script', '<\\/script')
html = ('<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
        '<style>' + inline_assets(css) + '</style></head><body><div id="root"></div><script>' + js + '</script></body></html>')
open(OUT, 'w', encoding='utf8').write(html)
print(len(html)//1024, 'KB', len(cache), 'assets inlined')
