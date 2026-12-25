#!/usr/bin/env python3
"""Dibuja los fondos con dibujo del acabado Vidrio: listones de madera y ondas talladas (Franco 2026-12-25).

Deja un .webp por dibujo y color en app/fondos/. Todo sale de fórmulas: no usa fotos ni dibujos de nadie.
El tercer fondo, Luz de estudio, son solo degradados y vive en los estilos de app/index.html.

Uso: python3 scripts/dibujar_fondos.py            # todos (necesita numpy y Pillow)
     python3 scripts/dibujar_fondos.py ondas-ash  # solo uno

Si cambias un dibujo, cámbiale también el nombre al archivo: los celulares guardan la copia y no la vuelven a pedir.
"""
import os, sys
import numpy as np
from PIL import Image

ANCHO, ALTO = 786, 1704  # un celular de 393 × 852 al doble
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'fondos')
# oscuros: color del fondo (el del tema o algo más oscuro), luz principal y luz cálida
# claros: color del fondo, luz, tono de la tabla y sombra entre tablas
OSCUROS = {
    'charcoal': ('#191C22', '#5C7FAE', '#C98436'),
    'dark': ('#1A110B', '#B4752F', '#E09A42'),
    'forest': ('#0F1C16', '#5E9670', '#B79A45'),
}
CLAROS = {
    'light': ('#F3E4D0', '#FFFAF2', '#D9A978', '#A87446'),
    'ash': ('#E9E6DB', '#FDFCF7', '#CDBF9F', '#A79E82'),
}

y, x = np.mgrid[0:ALTO, 0:ANCHO].astype(float)
X, Y = x / ANCHO, y / ALTO


def color(s):
    return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)


def suave(a, b, t):
    t = np.clip((t - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def foco(cx, cy, rx, ry, p):
    return np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2) ** (p / 2))


def fibra(azar, alto, ancho):
    """Ruido estirado: la fibra de la madera."""
    a = azar.standard_normal((ALTO, ANCHO))
    fy, fx = np.fft.fftfreq(ALTO)[:, None], np.fft.rfftfreq(ANCHO)[None]
    a = np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * np.pi ** 2 * ((alto * fy) ** 2 + (ancho * fx) ** 2)), a.shape)
    return a / a.std()


def listones():
    paso = 74
    azar = np.random.default_rng(3)
    n, u = np.floor(x / paso).astype(int), (x / paso) % 1
    tono = azar.uniform(-1, 1, 40)[n]
    cara = suave(0, .035, u) * (1 - suave(.84, .90, u))
    perfil = np.exp(-((u - .06) / .05) ** 2) * .40 + .60 * (1 - .45 * u)
    madera = np.clip(1 + .14 * tono + .13 * fibra(azar, 230, 1.0) + .10 * fibra(azar, 90, 2.8), .4, 1.7)
    luz = foco(.90, 0, .85, .46, 1.5)
    calida = foco(.62, .10, .75, .42, 1.6) * .75 + foco(0, 1, .95, .42, 1.6)
    return {
        'brillo': cara * perfil * madera * (.05 + .26 * luz), 'calido': cara * perfil * madera * .27 * calida + cara * .02,
        'sombra': (1 - cara) * .50 + cara * .10,
        'tabla': cara * (.30 - .30 * perfil + .16 * (madera - 1) + .10), 'canto': (1 - cara) * .42, 'luz': luz,
    }


def ondas():
    f = Y * 8.2 + .95 * np.sin(X * 2.3 + Y * 2.6 + .4) + .35 * np.sin(X * 4.1 - Y * 4.4 + 1.7) + 1.3 * X
    u = f % 1
    canto, cara = np.exp(-((u - .025) / .03) ** 2), (1 - u) ** 1.4
    veta = 1 + .06 * fibra(np.random.default_rng(5), 1.0, 70)
    luz = foco(.88, .02, .85, .46, 1.5)
    calida = foco(.55, .16, .80, .36, 1.6) * .55 + foco(.05, .98, .95, .42, 1.6)
    hondo = np.exp(-((1 - u) / .13) ** 2)
    return {
        'brillo': (cara * .70 + canto * .40) * veta * (.05 + .30 * luz), 'calido': (cara * .8 + canto * .5) * veta * .27 * calida,
        'sombra': hondo * .55 + u * .12,
        'tabla': .06 + .26 * u + .5 * (veta - 1), 'canto': hondo * .30, 'luz': np.clip(luz * .8 + canto * .5, 0, 1),
    }


def pintar(d, tema):
    if tema in OSCUROS:  # la madera aparece donde le da la luz
        bg, luz, calida = map(color, OSCUROS[tema])
        o = bg * (1 - np.clip(d['sombra'], 0, 1)[..., None] * .75)
        o = o + (luz - o) * np.clip(d['brillo'], 0, 1)[..., None]
        o = o + (calida - o) * np.clip(d['calido'], 0, 1)[..., None]
    else:  # la madera es clara y se dibuja con la sombra
        bg, luz, tabla, canto = map(color, CLAROS[tema])
        o = bg + (tabla - bg) * np.clip(d['tabla'], 0, 1)[..., None]
        o = o + (canto - o) * np.clip(d['canto'], 0, 1)[..., None]
        o = o + (luz - o) * np.clip(d['luz'] * .45, 0, 1)[..., None]
    o = o + np.random.default_rng(7).standard_normal((ALTO, ANCHO, 1)) * .7  # un grano mínimo, para que no se vean franjas
    return Image.fromarray(np.clip(o, 0, 255).astype('uint8'))


DIBUJOS = {'listones': listones, 'ondas': ondas}

if __name__ == '__main__':
    pedidos = sys.argv[1:] or [f'{n}-{t}' for n in DIBUJOS for t in (*OSCUROS, *CLAROS)]
    os.makedirs(SALIDA, exist_ok=True)
    capas = {}
    for p in pedidos:
        nombre, tema = p.split('-')
        capas[nombre] = capas.get(nombre) or DIBUJOS[nombre]()
        ruta = os.path.join(SALIDA, p + '.webp')
        pintar(capas[nombre], tema).save(ruta, quality=93, method=6)
        print(f'{p}: {os.path.getsize(ruta) // 1024} KB')
