#!/usr/bin/env python3
"""Arma la carpeta que se publica en GitHub Pages: la app de main y, en pr/N/,
una copia de la app de cada PR abierto para probarla en el celular.

    python3 scripts/publicar/armar_sitio.py _sitio

Lo corre .github/workflows/publicar.yml. Sin dependencias. Variables:
  SUPABASE_URL, SUPABASE_CLAVE  arman config.js (si faltan, la app las pide)
  GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_SHA  para listar y bajar los PR
  SIN_PR=1  publica solo main (para probar en el computador)

Nunca ejecuta código de un PR: solo copia los archivos de su carpeta app/.
"""
import io
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import urllib.error
import urllib.request

RAIZ = os.path.normpath(os.path.join(os.path.dirname(__file__), "..", ".."))
AVISO = os.path.join(os.path.dirname(__file__), "aviso-prueba.html")


def git(*args, salida=True):
    r = subprocess.run(["git", *args], cwd=RAIZ, check=True, capture_output=True)
    return r.stdout if salida else None


def preparar(carpeta, version, pr=None):
    """Lo mismo que se le hace a la app al publicar: config.js, versión y sin el ejemplo."""
    url, clave = os.environ.get("SUPABASE_URL", ""), os.environ.get("SUPABASE_CLAVE", "")
    if url and clave:
        with open(os.path.join(carpeta, "config.js"), "w", encoding="utf-8") as f:
            f.write('window.GYM_CONFIG={url:"%s",clave:"%s"};\n' % (url, clave))
    for nombre in ("index.html", "sw.js"):
        ruta = os.path.join(carpeta, nombre)
        if not os.path.exists(ruta):
            continue
        txt = open(ruta, encoding="utf-8").read().replace("__VERSION__", version)
        if pr is not None and nombre == "sw.js":
            # Las copias guardadas son de todo el sitio: con otro nombre, la versión de
            # prueba no borra las de la oficial ni al revés.
            txt = txt.replace("gym-app-", f"gym-pr{pr}-app-")
        if pr is not None and nombre == "index.html":
            aviso = open(AVISO, encoding="utf-8").read().replace("__PR__", str(pr))
            i = txt.rfind("</body>")
            txt = txt[:i] + aviso + txt[i:] if i >= 0 else txt + aviso
        open(ruta, "w", encoding="utf-8").write(txt)
    ejemplo = os.path.join(carpeta, "config.ejemplo.js")
    if os.path.exists(ejemplo):
        os.remove(ejemplo)


def version_datos(texto):
    m = re.search(r"const VERSION = (\d+);", texto or "")
    return int(m.group(1)) if m else None


def prs_abiertos(repo, token):
    url = f"https://api.github.com/repos/{repo}/pulls?state=open&per_page=100"
    # El repo es público: si el token no alcanza, se pide sin token.
    for t in ([token] if token else []) + [None]:
        cab = {"Accept": "application/vnd.github+json", **({"Authorization": f"Bearer {t}"} if t else {})}
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=cab), timeout=30) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            print(f"No se pudo listar los PR ({e.code}){', se intenta sin token' if t else ''}")
    return []


def main():
    destino = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "_sitio")
    shutil.rmtree(destino, ignore_errors=True)
    shutil.copytree(os.path.join(RAIZ, "app"), destino, ignore=shutil.ignore_patterns("config.js"))
    # la fecha es la del commit y no la de hoy: al volver a publicar por un PR, la app de main no cambió
    # y no tiene que bajarse ni recargarse de nuevo en los celulares
    sha = git("rev-parse", "HEAD").decode().strip()
    fecha = git("show", "-s", "--format=%cs", "HEAD").decode().strip()
    preparar(destino, f"{fecha}-{sha[:7]}")
    datos_main = version_datos(open(os.path.join(RAIZ, "app", "datos", "local.js"), encoding="utf-8").read())

    lista = []
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    if repo and os.environ.get("SIN_PR") != "1":
        for p in prs_abiertos(repo, os.environ.get("GITHUB_TOKEN", "")):
            # Solo ramas de este repo (las de otros repos podrían traer cualquier cosa).
            if not p.get("head", {}).get("repo") or p["head"]["repo"]["full_name"] != repo:
                continue
            n, sha_pr = p["number"], p["head"]["sha"]
            try:
                git("fetch", "--quiet", "--depth=1", "origin", f"refs/pull/{n}/head", salida=False)
                tar = git("archive", "--format=tar", sha_pr, "app")
            except subprocess.CalledProcessError as e:
                print(f"PR #{n}: no se pudo bajar ({e.stderr.decode(errors='ignore').strip()}), se omite")
                continue
            carpeta = os.path.join(destino, "pr", str(n))
            tmp = carpeta + ".tmp"
            with tarfile.open(fileobj=io.BytesIO(tar)) as t:
                t.extractall(tmp, filter="data")
            shutil.move(os.path.join(tmp, "app"), carpeta)
            shutil.rmtree(tmp)
            if not os.path.exists(os.path.join(carpeta, "index.html")):
                shutil.rmtree(carpeta)
                continue
            preparar(carpeta, f"pr{n}-{sha_pr[:7]}", pr=n)
            local = os.path.join(carpeta, "datos", "local.js")
            datos_pr = version_datos(open(local, encoding="utf-8").read()) if os.path.exists(local) else None
            lista.append({
                "numero": n,
                "titulo": p["title"],
                "rama": p["head"]["ref"],
                "borrador": bool(p.get("draft")),
                "actualizado": p["updated_at"],
                "sha": sha_pr[:7],
                # Si el PR cambia la base del celular, la oficial podría no abrirla después.
                "cambia_datos": datos_pr is not None and datos_main is not None and datos_pr != datos_main,
            })
            print(f"PR #{n} publicado en pr/{n}/")
    os.makedirs(os.path.join(destino, "pr"), exist_ok=True)
    with open(os.path.join(destino, "pr", "lista.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(lista, key=lambda x: -x["numero"]), f, ensure_ascii=False, indent=1)
    print(f"Listo: {destino} ({len(lista)} PR)")


if __name__ == "__main__":
    main()
