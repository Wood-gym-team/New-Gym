#!/usr/bin/env python3
"""Arma app/muneco.js (el muñeco de músculos) a partir del SVG calcado que mandó Italo.

    python3 scripts/armar_muneco.py ruta/al/woodgym-calco.svg

El SVG original pesa ~1,3 MB porque sus trazos siguen los píxeles uno a uno. Acá se simplifican
(Ramer-Douglas-Peucker, ~1,5 unidades) y se redondean a enteros: queda en ~110 KB y se ve igual.

Del SVG se usa:
- `silueta` (relleno base) y las capas sin id (sombras y líneas, de la más clara a la más oscura);
- los paths con id (pecho_izq, cuadriceps_der, ...): las regiones que se pintan, una por músculo.
El SVG original no se guarda en el repo.
"""
import json
import math
import pathlib
import re
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "app" / "muneco.js"
EPS = 1.5
# capas que van encima de los músculos pintados (las líneas); el resto va debajo
LINEAS = {"#a45611", "#60300b", "#492407"}


def leer(d):
    subs = []
    for parte in re.split(r"[Mm]", d):
        n = [float(x) for x in re.findall(r"-?\d*\.?\d+(?:e-?\d+)?", parte)]
        pts = list(zip(n[0::2], n[1::2]))
        if len(pts) >= 3:
            subs.append(pts)
    return subs


def rdp(pts, e):
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    pila = [(0, len(pts) - 1)]
    while pila:
        a, b = pila.pop()
        (x1, y1), (x2, y2) = pts[a], pts[b]
        dx, dy = x2 - x1, y2 - y1
        largo = math.hypot(dx, dy)
        mejor, bi = -1.0, -1
        for i in range(a + 1, b):
            x, y = pts[i]
            dist = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / largo if largo > 1e-9 else math.hypot(x - x1, y - y1)
            if dist > mejor:
                mejor, bi = dist, i
        if mejor > e:
            keep[bi] = True
            pila += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]


def simplificar(sub, e):
    # polígono cerrado: se corta en el punto más lejano del primero y se simplifica cada mitad
    lejos = max(range(len(sub)), key=lambda i: (sub[i][0] - sub[0][0]) ** 2 + (sub[i][1] - sub[0][1]) ** 2)
    return rdp(sub[: lejos + 1], e)[:-1] + rdp(sub[lejos:] + [sub[0]], e)[:-1]


def a_path(subs, e, area_min):
    out = []
    for sub in subs:
        q = simplificar(sub, e)
        if len(q) < 3:
            continue
        area = abs(sum(q[i][0] * q[i - 1][1] - q[i - 1][0] * q[i][1] for i in range(len(q)))) / 2
        if area < area_min:
            continue
        r = [(round(x), round(y)) for x, y in q]
        out.append(f"M{r[0][0]} {r[0][1]}L" + " ".join(f"{x} {y}" for x, y in r[1:]) + "Z")
    return "".join(out)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    s = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    sil, abajo, arriba, reg = None, [], [], {}
    for m in re.finditer(r"<path\b([^>]*)>", s):
        t = m.group(1)
        d = re.search(r'\sd="([^"]*)"', t).group(1)
        pid = re.search(r'\bid="([^"]*)"', t)
        fill = (re.search(r'fill="([^"]*)"', t) or [None, ""])[1].lower()
        if pid and pid.group(1) == "silueta":
            sil = [fill, a_path(leer(d), EPS, 4)]
        elif pid:
            reg[pid.group(1)] = a_path(leer(d), EPS * 0.5, 1)
        else:
            (arriba if fill in LINEAS else abajo).append([fill, a_path(leer(d), EPS, 6)])
    if not sil or not reg:
        sys.exit("No encontré la silueta o las regiones con id en el SVG.")
    # transformaciones del SVG original: todo va en (0 90.52) escala .604686; las regiones, además, escala 2
    datos = {"t": "translate(0 90.52) scale(.604686)", "sil": sil, "abajo": abajo, "arriba": arriba, "reg": reg}
    js = ("// Generado por scripts/armar_muneco.py desde el SVG calcado de Italo (2026-12-01). No editar a mano.\n"
          "window.MUNECO = " + json.dumps(datos, ensure_ascii=False, separators=(",", ":")) + ";\n")
    SALIDA.write_text(js, encoding="utf-8")
    print(f"{SALIDA.relative_to(RAIZ)}: {len(js) // 1024} KB, {len(reg)} regiones")


if __name__ == "__main__":
    main()
