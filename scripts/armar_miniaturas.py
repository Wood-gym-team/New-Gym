"""Arma fotos chicas (320 px de ancho) de las fotos de free-exercise-db que usa la app.

   python3 scripts/armar_miniaturas.py

Las fotos originales miden 850 × 567 y abiertas ocupan ~2 MB cada una. En Editar rutina y en la sesión se ven
chiquitas, pero el celular igual las abre enteras: con decenas a la vez, Chrome en Android se quedaba sin memoria
para dibujar y mostraba partes en blanco (Italo 2026-12-17). Las tarjetas usan estas; el detalle usa las grandes.
Quedan en app/fotos/<carpeta>_<n>.jpg. Solo baja las que faltan.
"""
import io, json, re, sys, urllib.request
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
FOTOS = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"
SALIDA = RAIZ / "app/fotos"
ANCHO = 320


def nombre(url):
    # .../exercises/Barbell_Curl/0.jpg -> Barbell_Curl_0.jpg
    carpeta, archivo = url[len(FOTOS):].split("/")
    return f"{carpeta}_{archivo}"


def main():
    txt = (RAIZ / "app/catalogo.js").read_text(encoding="utf-8")
    urls = sorted(set(re.findall(re.escape(FOTOS) + r'[^"]+', txt)))
    SALIDA.mkdir(exist_ok=True)
    nuevas = 0
    for u in urls:
        dest = SALIDA / nombre(u)
        if dest.exists():
            continue
        datos = urllib.request.urlopen(u, timeout=30).read()
        im = Image.open(io.BytesIO(datos)).convert("RGB")
        alto = round(im.height * ANCHO / im.width)
        im.resize((ANCHO, alto), Image.LANCZOS).save(dest, "JPEG", quality=72, optimize=True, progressive=True)
        nuevas += 1
    print(f"{len(urls)} fotos, {nuevas} nuevas en {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    sys.exit(main())
