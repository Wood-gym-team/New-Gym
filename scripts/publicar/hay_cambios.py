#!/usr/bin/env python3
"""¿Cambiaron los PR abiertos desde la última publicación?

Compara los PR abiertos (número y commit) con pr/lista.json de la página publicada.
Escribe cambio=true/false en $GITHUB_OUTPUT (o lo muestra). Lo usa publicar.yml cada
10 minutos para publicar de nuevo solo cuando hace falta.
"""
import json
import os
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(__file__))
from armar_sitio import prs_abiertos  # noqa: E402


def main():
    repo = os.environ["GITHUB_REPOSITORY"]
    dueno, nombre = repo.split("/")
    abiertos = {(p["number"], p["head"]["sha"][:7]) for p in prs_abiertos(repo, os.environ.get("GITHUB_TOKEN", ""))
                if p.get("head", {}).get("repo") and p["head"]["repo"]["full_name"] == repo}
    try:
        url = f"https://{dueno.lower()}.github.io/{nombre}/pr/lista.json"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"Cache-Control": "no-cache"}), timeout=30) as r:
            publicados = {(p["numero"], p["sha"]) for p in json.load(r)}
    except Exception as e:  # sin lista publicada todavía: hay que publicar
        print(f"No se pudo leer la lista publicada ({e})")
        publicados = None
    cambio = publicados != abiertos
    print(f"Abiertos: {sorted(abiertos)} · publicados: {sorted(publicados) if publicados is not None else '-'} · cambio: {cambio}")
    salida = os.environ.get("GITHUB_OUTPUT")
    if salida:
        with open(salida, "a") as f:
            f.write(f"cambio={'true' if cambio else 'false'}\n")


if __name__ == "__main__":
    main()
