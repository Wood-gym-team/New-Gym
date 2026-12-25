#!/usr/bin/env python3
"""Arma app/catalogo.js (y la copia del conector de IA) a partir de data/ (ejercicios, músculos y rutinas base).

    python3 scripts/armar_catalogo.py

La app publicada solo ve la carpeta app/, así que el catálogo se copia ahí.
Correrlo cada vez que cambie data/ejercicios.json, data/musculos.json o data/rutinas-base.json.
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
    "espalda": "espalda", "pecho": "pecho", "cuadriceps": "cuad", "isquios_gluteos": "isq",
    "hombro_lateral": "lat", "hombro_posterior": "post", "triceps": "tri", "biceps": "bi",
    "pantorrillas": "pant", "hombro_anterior": "front", "abdomen": "abs", "lumbar": "lumbar",
    "antebrazo": "ante", "aductores": "adu", "trapecio": "trap",
}
EQUIPO = {
    "barra": "Barra", "mancuernas": "Mancuernas", "maquina": "Máquina", "polea": "Polea",
    "peso_corporal": "Sin máquina", "smith": "Smith", "banda": "Banda elástica", "otro": "Otro",
}
PATRON = {
    "empuje_horizontal": "empuje horizontal", "empuje_inclinado": "empuje inclinado",
    "empuje_vertical": "empuje vertical", "empuje_vertical_abajo": "empuje hacia abajo",
    "tiron_horizontal": "tirón horizontal", "tiron_vertical": "tirón vertical",
    "bisagra_cadera": "bisagra de cadera", "dominante_rodilla": "dominante de rodilla",
    "unilateral_pierna": "pierna a una pierna", "extension_rodilla": "extensión de rodilla",
    "flexion_rodilla": "flexión de rodilla", "flexion_plantar": "pantorrilla",
    "aduccion_horizontal": "cerrar los brazos", "abduccion_hombro": "elevación lateral",
    "abduccion_horizontal": "abrir los brazos atrás", "extension_hombro": "extensión de hombro",
    "flexion_codo": "flexión de codo", "extension_codo": "extensión de codo",
    "flexion_tronco": "flexión de tronco", "anti_extension": "estabilidad del tronco",
    "anti_rotacion": "resistir el giro", "rotacion_tronco": "giro del tronco", "flexion_lateral": "inclinación lateral",
    "extension_codo_arriba": "extensión de codo sobre la cabeza", "flexion_hombro": "elevación frontal",
    "remo_al_menton": "remo al mentón", "rotacion_externa": "rotación externa", "encogimiento": "encogimiento de hombros",
    "retraccion_escapular": "juntar escápulas", "flexion_muneca": "flexión de muñeca", "extension_muneca": "extensión de muñeca",
    "agarre": "agarre", "acarreo": "acarreo", "extension_lumbar": "extensión lumbar", "aduccion_cadera": "cerrar las piernas",
    "abduccion_cadera": "abrir las piernas", "sentadilla_sumo": "sentadilla abierta", "extension_cadera": "extensión de cadera",
}
FOTOS = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"


def main():
    ej = json.loads((RAIZ / "data/ejercicios.json").read_text(encoding="utf-8"))["ejercicios"]
    mus = json.loads((RAIZ / "data/musculos.json").read_text(encoding="utf-8"))
    fedb = {e["id"]: e for e in json.loads(
        (RAIZ / "data/fuentes/free-exercise-db.json").read_text(encoding="utf-8"))}

    MUS = {CORTO[k]: g["nombre"] for k, g in mus["grupos"].items()}
    EX = {}
    for e in ej:
        pat = PATRON.get(e["patron"], e["patron"].replace("_", " "))
        f = fedb.get(e.get("fedb_id") or "")
        como = e.get("pasos") or [e["tecnica"]]  # texto propio (2026-12-09)
        EX[e["id"]] = {
            "n": e["nombre"],
            "eq": EQUIPO.get(e["equipo"], e["equipo"]),
            "p": [CORTO[e["principal"]]],
            "s": [CORTO[m] for m in e["secundarios"]],
            "comp": e["mecanica"] == "compuesto",
            "fat": e["fatiga"],
            "pat": e["patron"],
            "why": f"Patrón {pat}; principal {MUS[CORTO[e['principal']]].lower()}.",
            "adj": "Si es la primera vez, parte liviano y busca el mínimo del rango con 1-2 en reserva.",
            "tec": e["tecnica"],
            # otras formas de decirlo, para el buscador (Italo 2026-12-09): sinónimos y el nombre en inglés
            "alias": list(dict.fromkeys(e.get("alias", []) + ([e["fedb_id"].replace("_", " ").replace("-", " ").strip()] if e.get("fedb_id") else []))),
            "como": como,
            "img": [FOTOS + i for i in (f or {}).get("images", [])[:2]],
            # parte del músculo que trabaja más, para el filtro por zonas (Italo 2026-12-11: Oblicuos dentro de Core)
            **({"enf": e["enfoque"]} if e.get("enfoque") else {}),
            # de los 61 de partida, los más comunes: el armador de rutinas y Series pendientes los prefieren
            **({"b": 1} if e.get("basico") else {}),
            # peso con mancuernas (Italo 2026-12-23): se anota una. "una": se usa una sola con las dos manos;
            # "par": mismo movimiento con barra y con dos mancuernas, para sugerir un peso al cambiar
            **({"una": 1} if e.get("una_mancuerna") else {}),
            # se mueve el cuerpo entero: cada serie va con banda, solo el cuerpo o lastre (Franco 2026-12-25)
            **({"cuerpo": 1} if e.get("carga_cuerpo") else {}),
            **({"par": e["par"]} if e.get("par") else {}),
        }
    # rutinas base para quien parte (Italo 2026-12-05): plantillas que se copian a las rutinas propias
    base = json.loads((RAIZ / "data/rutinas-base.json").read_text(encoding="utf-8"))["planes"]
    BASE = [{"id": p["id"], "n": p["nombre"], "veces": p["veces"],
             "rutinas": [{"n": r["nombre"], "slots": [{"alts": d["alts"], "sets": d["series"], "reps": d["reps"]}
                                                      for d in r["slots"]]} for r in p["rutinas"]]} for p in base]
    salida = (
        "// Generado por scripts/armar_catalogo.py desde data/. No editar a mano.\n"
        "window.CATALOGO = " + json.dumps({"MUS": MUS, "EX": EX, "BASE": BASE}, ensure_ascii=False, indent=0) + ";\n"
    )
    MCP = {"MUS": MUS, "EX": {k: {c: v[c] for c in ("n", "eq", "p", "s", "comp", "fat", "pat", "tec")} for k, v in EX.items()}}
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
