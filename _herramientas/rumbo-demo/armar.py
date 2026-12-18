"""Arma assets/estudio/rumbo-demo/: una copia congelada de la app Rumbo para el visor de la portada.

Uso, desde la raíz del repo: python3 _herramientas/rumbo-demo/armar.py [ruta del repo de Rumbo]  (por defecto ../rumbo)

Solo lee el repo de Rumbo. La copia queda sin servidor (LocalBackend), sin URL ni clave de Supabase, sin cliente de
Google Calendar, sin analítica ni service worker, con noindex y con demo.js (esta carpeta), que siembra la cuenta de
ejemplo de Camila cada vez que se abre y le avisa a la portada qué se hizo."""
import os, re, shutil, sys

BASE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(BASE))
ORIGEN = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(REPO, "..", "rumbo"))
DESTINO = os.path.join(REPO, "assets", "estudio", "rumbo-demo")
assert os.path.isfile(os.path.join(ORIGEN, "js", "store.js")), "no encuentro el repo de Rumbo en " + ORIGEN

if os.path.isdir(DESTINO):
    shutil.rmtree(DESTINO)
os.makedirs(DESTINO)

OMITIR_JS = {"supabase-2.117.2.js"}

def copiar(sub, omitir=()):
    for raiz, _, archivos in os.walk(os.path.join(ORIGEN, sub)):
        for a in archivos:
            if a in omitir or "LICENSE" in a or a.startswith("."):
                continue
            o = os.path.join(raiz, a)
            d = os.path.join(DESTINO, os.path.relpath(o, ORIGEN))
            os.makedirs(os.path.dirname(d), exist_ok=True)
            shutil.copy2(o, d)

copiar("js", OMITIR_JS)
copiar("css")
copiar("assets")

# store.js: sin servidor
p = os.path.join(DESTINO, "js", "store.js")
s = open(p, encoding="utf-8").read()
assert "const BACKEND = SupabaseBackend;" in s
s = s.replace("const BACKEND = SupabaseBackend;", "const BACKEND = LocalBackend;")
# la demo no habla con ningún servidor: sin URL ni clave de Supabase
s, n = re.subn(r'const SUPABASE_URL = "[^"]*";', 'const SUPABASE_URL = "";', s); assert n == 1
s, n = re.subn(r'const SUPABASE_KEY = "[^"]*";', 'const SUPABASE_KEY = "";', s); assert n == 1
open(p, "w", encoding="utf-8").write(s)

# gcal.js: sin ID de cliente (vacío = función oculta)
p = os.path.join(DESTINO, "js", "gcal.js")
s = open(p, encoding="utf-8").read()
s, n = re.subn(r'clientId: "[^"]*"', 'clientId: ""', s); assert n == 1
open(p, "w", encoding="utf-8").write(s)

# index.html: sin analítica, sin service worker, sin manifest, sin Supabase; con demo.js
s = open(os.path.join(ORIGEN, "index.html"), encoding="utf-8").read()
s = re.sub(r'<script>window\.va=.*?</script>\n', "", s, count=1)
s = s.replace('<script defer src="/_vercel/insights/script.js"></script>\n', "")
s = s.replace('  <link rel="manifest" href="manifest.json" />\n', "")
s = s.replace('  <script src="js/vendor/supabase-2.117.2.js"></script>\n', "")
s = s.replace('<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />',
              '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />\n  <meta name="robots" content="noindex" />')
i = s.index('  <script>\n    /* Versión nueva: el service worker')
j = s.index("</script>", i) + len("</script>")
s = s[:i] + '  <script src="demo.js"></script>' + s[j:]
for basura in ("insights", "serviceWorker", "supabase-2", "manifest.json"):
    assert basura not in s, basura
open(os.path.join(DESTINO, "index.html"), "w", encoding="utf-8").write(s)
shutil.copy2(os.path.join(BASE, "demo.js"), os.path.join(DESTINO, "demo.js"))

n = sum(len(f) for _, _, f in os.walk(DESTINO))
tam = sum(os.path.getsize(os.path.join(r, x)) for r, _, f in os.walk(DESTINO) for x in f)
print(f"rumbo-demo: {n} archivos, {tam/1e6:.1f} MB")
