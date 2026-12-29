"""Valida los datos de ejercicios de la app.

Uso:  python scripts/validar_datos.py

Revisa que:
- cada músculo exista en data/musculos.json,
- los textos estén parejos (4 pasos, largo, punto final, sin masculino) y no se repitan nombres,
- cada fedb_id exista en free-exercise-db y cada ejercicio tenga sus pasos,
- cada ejercicio esté en una sola familia de data/sustitutos.json, con el mismo músculo principal que las demás de su familia,
- cada ejercicio sin equipo esté en una lista de data/filtros.json,
- las rutinas base usen ejercicios del catálogo, y las alternativas de cada slot
  sean de la misma familia que la A o de una parecida,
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
    if not e.get("cardio") and e["principal"] in e["secundarios"]:
        mal.append(f"{e['id']}: el músculo principal está también en secundarios")
    return mal


def main():
    musculos = cargar("musculos.json")
    catalogo = {e["id"]: e for e in cargar("ejercicios.json")["ejercicios"]}
    fedb = {e["id"]: e for e in cargar("fuentes/free-exercise-db.json")}
    grupos = musculos["grupos"]
    errores = []

    for e in catalogo.values():
        # cardio (Francois 2026-12-29): va en minutos y no suma series de ningún músculo
        if e.get("cardio"):
            if e.get("principal") or e.get("secundarios") or not e.get("por_tiempo"):
                errores.append(f"{e['id']}: el cardio va por tiempo y sin músculos")
            if (e["equipo"] == "maquina") != bool(e.get("sin_maquina")) or not catalogo.get(e.get("sin_maquina") or e["id"], {}).get("cardio"):
                errores.append(f"{e['id']}: 'sin_maquina' dice qué cardio lo reemplaza, y va solo en los de máquina")
        for m in [] if e.get("cardio") else [e["principal"], *e["secundarios"]]:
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

    sus = cargar("sustitutos.json")
    familias = {f["id"]: f for f in sus["familias"]}
    familia = {i: f["id"] for f in sus["familias"] for i in f["ejercicios"]}
    en_familias = [i for f in sus["familias"] for i in f["ejercicios"]]
    errores += [f"sustitutos: falta poner {i} en una familia" for i, e in catalogo.items() if i not in familia and not e.get("cardio")]
    errores += [f"sustitutos: {i} está en más de una familia" for i in sorted({i for i in en_familias if en_familias.count(i) > 1})]
    for i in [*en_familias, *sus["livianos"], *sus["avanzados"], *sus["un_lado"], *sum(sus["mismo_puesto"], []), *sum(sus["mismo_ejercicio"], [])]:
        if i not in catalogo:
            errores.append(f"sustitutos: ejercicio desconocido {i}")
    iguales = sum(sus["mismo_ejercicio"], [])
    errores += [f"sustitutos: {i} está en más de un grupo de mismo_ejercicio" for i in sorted({i for i in iguales if iguales.count(i) > 1})]
    errores += [f"sustitutos: mismo_ejercicio junta familias distintas: {g}" for g in sus["mismo_ejercicio"] if len({familia.get(i) for i in g}) != 1]
    principal = {}
    trabajan = {f["id"]: {m for i in f["ejercicios"] if i in catalogo for m in [catalogo[i]["principal"], *catalogo[i]["secundarios"]]} for f in sus["familias"]}
    for f in sus["familias"]:
        ms = {catalogo[i]["principal"] for i in f["ejercicios"] if i in catalogo}
        principal[f["id"]] = ms
        if len(ms) != 1:
            errores.append(f"sustitutos: la familia {f['id']} mezcla músculos principales {sorted(ms)}")
        if bool(f.get("parecidas")) != bool(f.get("diferencia")):
            errores.append(f"sustitutos: a {f['id']} le faltan las parecidas o la diferencia")
    for f in sus["familias"]:
        for c in f.get("parecidas", []):
            # en las bisagras de cadera manda el glúteo o el isquiotibial: valen si el principal de cada una trabaja también en la otra
            if c == f["id"] or not (principal.get(c, set()) <= trabajan[f["id"]] and principal[f["id"]] <= trabajan.get(c, set())):
                errores.append(f"sustitutos: {c} no puede ser parecida de {f['id']}")

    errores += [f"sustitutos: a {f['id']} le falta el movimiento" for f in sus["familias"] if not f.get("movimiento")]

    # filtros por equipo: todo ejercicio sin equipo dice si se hace en casa, si es de calistenia o si pide un aparato (Francois 2026-12-28)
    fil = cargar("filtros.json")
    lugares = [*fil["casa"], *fil["calistenia"], *fil["aparato"]]
    errores += [f"filtros: ejercicio desconocido {i}" for i in [*lugares, *fil["banco"]] if i not in catalogo]
    errores += [f"filtros: {i} está en más de una lista" for i in sorted({i for i in lugares if lugares.count(i) > 1})]
    errores += [f"filtros: falta poner {e['id']} en casa, calistenia o aparato" for e in catalogo.values() if e["equipo"] == "peso_corporal" and e["id"] not in lugares]

    # qué respalda cada músculo (Franco 2026-12-28): que la familia y el músculo existan, sin repetir, y con su fuente en ciencia/
    ev, vistas = cargar("evidencia-musculos.json"), set()
    for r in ev["reglas"]:
        for f in r["familias"]:
            if f not in familias or r["musculo"] not in trabajan.get(f, set()):
                errores.append(f"evidencia: {r['musculo']} no es un músculo de la familia {f}")
            if (f, r["musculo"]) in vistas:
                errores.append(f"evidencia: {r['musculo']} está dos veces en {f}")
            vistas.add((f, r["musculo"]))
        if r["nivel"] not in ev["niveles"] or r["nivel"] == "sin_fuente" or not r["texto"] or not r["fuentes"]:
            errores.append(f"evidencia: a {r['musculo']} en {r['familias']} le falta el nivel, el texto o la fuente")
        errores += [f"evidencia: no existe la ficha {k}" for k in r["fuentes"] if not (DATA.parent / "ciencia" / "fichas" / f"{k}.json").exists()]

    # estudios que se muestran al comparar dos ejercicios (Franco 2026-12-28)
    for k, e in cargar("estudios.json")["estudios"].items():
        errores += [f"estudios: a {k} le falta {c}" for c in ("autor", "anio", "midio", "muestra", "musculo", "valores", "url") if not e.get(c)]
        if not e.get("url", "").startswith("https://"):
            errores.append(f"estudios: la dirección de {k} no es https")
        if e.get("midio") not in ("crecimiento", "activacion"):
            errores.append(f"estudios: {k} mide algo desconocido: {e.get('midio')}")
        if e.get("midio") == "crecimiento" and not e.get("titular"):
            errores.append(f"estudios: a {k} le falta el titular")
        if len(e.get("valores", {})) < 2:
            errores.append(f"estudios: {k} necesita al menos dos ejercicios")
        errores += [f"estudios: {k} mide un ejercicio desconocido: {i}" for i in e.get("valores", {}) if i not in catalogo]

    # cómo se hace cada ejercicio, para medir el parecido (Francois, 2026-12-29)
    par = cargar("parecido.json")
    POSTURAS = {"pie", "sentado", "boca_arriba", "boca_abajo", "inclinado", "de_lado", "colgado", "suspendido", "plancha", "rodillas", "cuatro_apoyos", "invertido"}
    CAMPOS = {"articulaciones", "angulo", "postura", "apoyo", "carga", "variante", "un_lado", "con_peso"}
    if set(par["familias"]) != set(familias):
        errores.append(f"parecido: familias que faltan o sobran {sorted(set(par['familias']) ^ set(familias))}")
    errores += [f"parecido: ejercicio desconocido {i}" for i in par["ejercicios"] if i not in catalogo]
    for fam, k, d in [*((True, *x) for x in par["familias"].items()), *((False, *x) for x in par["ejercicios"].items())]:
        if set(d) - CAMPOS or d.get("postura", "pie") not in POSTURAS or d.get("apoyo", 0) not in (0, 1):
            errores.append(f"parecido: {k} tiene un dato que no se usa o una postura desconocida")
        if fam and not CAMPOS - {"variante", "un_lado", "con_peso"} <= set(d):
            errores.append(f"parecido: a la familia {k} le falta un dato")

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
                        if familia.get(b) not in [familia.get(a["id"]), *familias.get(familia.get(a["id"]), {}).get("parecidas", [])]:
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
