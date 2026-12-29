#!/usr/bin/env python3
"""Arma app/catalogo.js (y la copia del conector de IA) a partir de data/ (ejercicios, músculos y rutinas base).

    python3 scripts/armar_catalogo.py

La app publicada solo ve la carpeta app/, así que el catálogo se copia ahí.
Correrlo cada vez que cambie data/ejercicios.json, data/musculos.json, data/sustitutos.json, data/parecido.json, data/filtros.json, data/estudios.json, data/fuerza.json o data/rutinas-base.json.
verificar.sh avisa si quedó desactualizado.
"""
import json
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "app" / "catalogo.js"
# copia corta para el conector de IA (supabase/functions/mcp), que no ve la carpeta app/
SALIDA_MCP = RAIZ / "supabase" / "functions" / "mcp" / "catalogo.json"

# claves cortas que usa la interfaz (las mismas del prototipo y del muñeco)
CORTO = {
    "espalda": "espalda", "pecho": "pecho", "cuadriceps": "cuad", "isquiotibiales": "isq", "gluteos": "glu",
    "hombro_lateral": "lat", "hombro_posterior": "post", "triceps": "tri", "biceps": "bi",
    "pantorrillas": "pant", "hombro_anterior": "front", "abdomen": "abs", "lumbar": "lumbar",
    "antebrazo": "ante", "aductores": "adu", "trapecio": "trap",
}
EQUIPO = {
    "barra": "Barra", "mancuernas": "Mancuernas", "maquina": "Máquina", "polea": "Polea",
    "peso_corporal": "Sin máquina", "smith": "Smith", "banda": "Banda elástica", "otro": "Otro",
    "aire_libre": "Aire libre",
}


def main():
    ej = json.loads((RAIZ / "data/ejercicios.json").read_text(encoding="utf-8"))["ejercicios"]
    mus = json.loads((RAIZ / "data/musculos.json").read_text(encoding="utf-8"))

    MUS = {CORTO[k]: g["nombre"] for k, g in mus["grupos"].items()}
    # qué ejercicio reemplaza a cuál (Franco 2026-12-27): familia de cada uno y las parecidas
    sus = json.loads((RAIZ / "data/sustitutos.json").read_text(encoding="utf-8"))
    FAMILIA = {i: f["id"] for f in sus["familias"] for i in f["ejercicios"]}
    PUESTO = {i: n for n, g in enumerate(sus["mismo_puesto"], 1) for i in g}  # usan la misma máquina
    MISMO = {i: n for n, g in enumerate(sus["mismo_ejercicio"], 1) for i in g}  # el mismo ejercicio con otro equipo
    CERCA = {f["id"]: {"f": f["parecidas"], "d": f["diferencia"]} for f in sus["familias"] if f.get("parecidas")}
    # estudios que se muestran al comparar dos ejercicios (Franco 2026-12-28)
    est = json.loads((RAIZ / "data/estudios.json").read_text(encoding="utf-8"))
    ESTUDIOS = est["estudios"]
    FIL = json.loads((RAIZ / "data/filtros.json").read_text(encoding="utf-8"))  # con qué se puede hacer (Francois 2026-12-28)
    FUERZA = {k: v for k, v in json.loads((RAIZ / "data/fuerza.json").read_text(encoding="utf-8")).items() if k != "_nota"}  # repeticiones por % del máximo (Nuzzo 2023)
    # qué estudio respalda cada músculo en cada familia (Franco 2026-12-28)
    EVID = {}
    for r in json.loads((RAIZ / "data/evidencia-musculos.json").read_text(encoding="utf-8"))["reglas"]:
        for f in r["familias"]:
            EVID.setdefault(f, {})[CORTO[r["musculo"]]] = {"n": r["nivel"], "t": r["texto"], "f": r["fuentes"]}
    # cómo se hace cada uno, para medir cuánto se parecen dos (app/parecido.js; Francois 2026-12-29)
    PAR = json.loads((RAIZ / "data/parecido.json").read_text(encoding="utf-8"))

    def como_se_hace(i):
        d = {**PAR["familias"][FAMILIA[i]], **PAR["ejercicios"].get(i, {})}
        return {"a": d["articulaciones"], "g": d["angulo"], "p": d["postura"], "t": d["apoyo"], "c": d["carga"],
                **({"v": d["variante"]} if d.get("variante") else {}), **({"u": 1} if d.get("un_lado") or i in sus["un_lado"] else {}),
                # se hace con el cuerpo, pero se le agrega peso: cuenta como los que se cargan
                **({"k": 1} if d.get("con_peso") else {})}

    MOVIMIENTO = {f["id"]: f["movimiento"] for f in sus["familias"]}
    EX = {}
    for e in ej:
        como = e.get("pasos") or [e["tecnica"]]  # texto propio (2026-12-09)
        EX[e["id"]] = {
            "n": e["nombre"],
            "eq": EQUIPO.get(e["equipo"], e["equipo"]),
            "p": [CORTO[e["principal"]]] if e.get("principal") else [],
            "s": [CORTO[m] for m in e.get("secundarios", [])],
            "comp": e["mecanica"] == "compuesto",
            "pat": e["patron"],
            # familia de sustitutos; liviano (la carga puede quedar corta), avanzado (pide mucha técnica o fuerza), de a un lado
            **({} if e.get("cardio") else {"g": FAMILIA[e["id"]], "m": como_se_hace(e["id"])}),
            # cardio (Francois 2026-12-29): va en minutos y no suma series; "fuera" lo reemplaza donde no hay máquina
            **({"cardio": 1} if e.get("cardio") else {}),
            **({"fuera": e["sin_maquina"]} if e.get("sin_maquina") else {}),
            **({"fac": 1} if e["id"] in sus["livianos"] else {}),
            **({"dif": 1} if e["id"] in sus["avanzados"] else {}),
            **({"pu": PUESTO[e["id"]]} if e["id"] in PUESTO else {}),
            **({"mej": MISMO[e["id"]]} if e["id"] in MISMO else {}),
            **({"lado": 1} if e["id"] in sus["un_lado"] else {}),
            # para los filtros: se hace en casa sin equipo, es de calistenia, pide un banco
            **({"casa": 1} if e["id"] in FIL["casa"] else {}),
            **({"cal": 1} if e["id"] in FIL["calistenia"] or (e["id"] in FIL["casa"] and (e["equipo"] == "peso_corporal" or e.get("cardio"))) else {}),
            **({"banco": 1} if e["id"] in FIL["banco"] else {}),
            "tec": e["tecnica"],
            # otras formas de decirlo, para el buscador (Italo 2026-12-09): sinónimos y el nombre en inglés
            "alias": list(dict.fromkeys(e.get("alias", []) + ([e["fedb_id"].replace("_", " ").replace("-", " ").strip()] if e.get("fedb_id") else []))),
            "como": como,
            # parte del músculo que trabaja más, para el filtro por zonas (Italo 2026-12-11: Oblicuos dentro de Core)
            **({"enf": e["enfoque"]} if e.get("enfoque") else {}),
            # de los 61 de partida, los más comunes: el armador de rutinas y Series pendientes los prefieren
            **({"b": 1} if e.get("basico") else {}),
            # peso con mancuernas (Italo 2026-12-23): se anota una. "una": se usa una sola con las dos manos;
            # "par": se midió cuánto se levanta con barra y con dos mancuernas (data/fuerza.json), para sugerir un peso al cambiar
            **({"una": 1} if e.get("una_mancuerna") else {}),
            # se mueve el cuerpo entero: cada serie va con banda, solo el cuerpo o lastre (Franco 2026-12-25)
            **({"cuerpo": 1} if e.get("carga_cuerpo") else {}),
            # se mide por tiempo: la casilla de reps guarda segundos y no lleva RIR (Franco 2026-12-26)
            **({"seg": 1} if e.get("por_tiempo") else {}),
            **({"par": e["par"]} if e.get("par") else {}),
            # vez que se dibujó: va en la dirección de la animación para que el celular pida la nueva (2026-12-25)
            **({"mv": e["dibujo"]} if e.get("dibujo", 1) > 1 else {}),
            # tiene además la versión mujer, y cuántas veces se dibujó (Franco 2026-12-26)
            **({"mj": e["mujer"]} if e.get("mujer") else {}),
        }
    # rutinas base para quien parte (Italo 2026-12-05): plantillas que se copian a las rutinas propias
    base = json.loads((RAIZ / "data/rutinas-base.json").read_text(encoding="utf-8"))["planes"]
    BASE = [{"id": p["id"], "n": p["nombre"], "veces": p["veces"],
             "rutinas": [{"n": r["nombre"], "slots": [{"alts": d["alts"], "sets": d["series"], "reps": d["reps"]}
                                                      for d in r["slots"]]} for r in p["rutinas"]]} for p in base]
    salida = (
        "// Generado por scripts/armar_catalogo.py desde data/. No editar a mano.\n"
        "window.CATALOGO = " + json.dumps({"MUS": MUS, "EX": EX, "BASE": BASE, "CERCA": CERCA, "MOVIMIENTO": MOVIMIENTO, "ESTUDIOS": ESTUDIOS, "FUERZA": FUERZA, "EVID": EVID}, ensure_ascii=False, indent=0) + ";\n"
    )
    MCP = {"MUS": MUS, "FUERZA": FUERZA, "EX": {k: {c: v[c] for c in ("n", "eq", "p", "s", "comp", "b", "g", "pat", "tec", "cuerpo", "seg", "cardio") if c in v} for k, v in EX.items()}}
    salida_mcp = json.dumps(MCP, ensure_ascii=False, indent=0) + "\n"
    if "--revisar" in sys.argv:
        for ruta, texto in ((SALIDA, salida), (SALIDA_MCP, salida_mcp)):
            if not ruta.exists() or ruta.read_text(encoding="utf-8") != texto:
                print(f"{ruta.relative_to(RAIZ)} está desactualizado: corre python3 scripts/armar_catalogo.py")
                sys.exit(1)
        return
    SALIDA.write_text(salida, encoding="utf-8")
    SALIDA_MCP.parent.mkdir(parents=True, exist_ok=True)
    SALIDA_MCP.write_text(salida_mcp, encoding="utf-8")
    print(f"app/catalogo.js: {len(EX)} ejercicios")


if __name__ == "__main__":
    main()
