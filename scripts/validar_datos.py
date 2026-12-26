"""Valida los datos de ejercicios de la app.

Uso:  python scripts/validar_datos.py

Revisa que:
- cada músculo exista en data/musculos.json,
- los textos estén parejos (4 pasos, largo, punto final, sin masculino) y no se repitan nombres,
- cada fedb_id exista en free-exercise-db y cada ejercicio tenga sus pasos,
- las rutinas base usen ejercicios del catálogo, y las alternativas de cada slot
  tengan el mismo patrón y músculo principal que la A,
"""

import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DATA = RAIZ / "data"
URL_IMG = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"


def cargar(nombre):
    return json.loads((DATA / nombre).read_text(encoding="utf-8"))


# Palabras que hablan de la persona en masculino: los textos sirven igual para cualquiera.
GENERO = re.compile(r"quedar (derecho|colgado|apoyado|parado|sentado)|\b(cansado|erguido)\b|colgado (con|de)|sentado o|o sentado", re.I)


def revisar_texto(e):
    """Los textos de cada ejercicio, parejos: 4 pasos completos y un consejo que no repite un paso."""
    mal = []
    if len(e["pasos"]) != 4:
        mal.append(f"{e['id']}: tiene {len(e['pasos'])} pasos y van 4")
    for x in [e["tecnica"], *e["pasos"]]:
        if not 20 <= len(x) <= 160 or x[0] != x[0].upper() or not x.endswith("."):
            mal.append(f"{e['id']}: texto muy corto, muy largo, sin mayúscula o sin punto: «{x}»")
        if GENERO.search(x) or "  " in x:
            mal.append(f"{e['id']}: texto en masculino o con espacios de más: «{x}»")
    if e["tecnica"] in e["pasos"] or len(set(e["pasos"])) != len(e["pasos"]):
        mal.append(f"{e['id']}: hay un texto repetido")
    if e["principal"] in e["secundarios"]:
        mal.append(f"{e['id']}: el músculo principal está también en secundarios")
    return mal


def main():
    musculos = cargar("musculos.json")
    catalogo = {e["id"]: e for e in cargar("ejercicios.json")["ejercicios"]}
    fedb = {e["id"]: e for e in cargar("fuentes/free-exercise-db.json")}
    grupos = musculos["grupos"]
    errores = []

    for e in catalogo.values():
        for m in [e["principal"], *e["secundarios"]]:
            if m not in grupos:
                errores.append(f"{e['id']}: músculo desconocido '{m}'")
        if e["fedb_id"] and e["fedb_id"] not in fedb:
            errores.append(f"{e['id']}: fedb_id '{e['fedb_id']}' no existe")
        if not e.get("pasos") or not all(isinstance(x, str) and x.strip() for x in e["pasos"]):
            errores.append(f"{e['id']}: faltan los pasos de cómo se hace")
        else:
            errores += revisar_texto(e)
        if e.get("una_mancuerna") and e["equipo"] != "mancuernas":
            errores.append(f"{e['id']}: 'una_mancuerna' es solo para ejercicios con mancuernas")
        if e.get("por_tiempo") and e.get("carga_cuerpo"):
            errores.append(f"{e['id']}: 'por_tiempo' y 'carga_cuerpo' no van juntos")
        if e.get("par") and e["equipo"] not in ("barra", "mancuernas"):
            errores.append(f"{e['id']}: 'par' es solo para barra y mancuernas")
    nombres = [e["nombre"].lower() for e in catalogo.values()]
    errores += [f"nombre repetido: {n}" for n in {n for n in nombres if nombres.count(n) > 1}]
    for par in {e["par"] for e in catalogo.values() if e.get("par")}:
        if len({e["equipo"] for e in catalogo.values() if e.get("par") == par}) != 2:
            errores.append(f"par '{par}': le falta la versión con barra o con mancuernas")

    ruta_base = DATA / "rutinas-base.json"
    if ruta_base.exists():
        for plan in cargar("rutinas-base.json")["planes"]:
            for r in plan["rutinas"]:
                for i, d in enumerate(r["slots"], 1):
                    donde = f"rutinas-base {plan['id']} › {r['nombre']} › slot {i}"
                    faltan = [a for a in d["alts"] if a not in catalogo]
                    if faltan:
                        errores.append(f"{donde}: ejercicio desconocido {faltan}")
                        continue
                    a = catalogo[d["alts"][0]]
                    for b in d["alts"][1:]:
                        if (catalogo[b]["patron"], catalogo[b]["principal"]) != (a["patron"], a["principal"]):
                            errores.append(f"{donde}: {b} no es equivalente a {a['id']}")
                    lo, hi = d["reps"]
                    if not (1 <= d["series"] <= 6 and 1 <= lo < hi):
                        errores.append(f"{donde}: series o reps fuera de rango")

    # cada ejercicio tiene su cuadro quieto y su movimiento en la app (la carpeta se sube cuando se aprueben las animaciones)
    for i in catalogo if (RAIZ / "app/mov").exists() else ():
        for ext in ("webp", "avif"):
            if not (RAIZ / f"app/mov/{i}.{ext}").exists():
                errores.append(f"falta app/mov/{i}.{ext}")
    # la versión mujer: los ejercicios con `mujer` tienen sus dos archivos, y no hay archivos de más
    van = {f"{i}.{ext}" for i, e in catalogo.items() if e.get("mujer") for ext in ("webp", "avif")}
    hay = {f.name for f in (RAIZ / "app/mov/mujer").glob("*")}
    errores += [f"falta app/mov/mujer/{f}" for f in sorted(van - hay)] + [f"app/mov/mujer/{f} sobra: a su ejercicio le falta `mujer`" for f in sorted(hay - van)]

    if errores:
        print("ERRORES:")
        for err in errores:
            print("  -", err)
    else:
        print(f"OK: {len(catalogo)} ejercicios, todos los enlaces son válidos.")

    print("\nEjemplo de imagen:", URL_IMG + fedb[catalogo["pec_deck"]["fedb_id"]]["images"][0])
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
