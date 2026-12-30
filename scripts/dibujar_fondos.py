#!/usr/bin/env python3
"""Dibuja los fondos con dibujo del acabado Vidrio: listones de madera con luz desde arriba y ondas talladas (Franco 2026-12-25).

Deja un .webp por dibujo y color en app/fondos/. Todo sale de fórmulas: no usa fotos ni dibujos de nadie.
El tercer fondo, Luz de estudio, son solo degradados y vive en los estilos de app/index.html.

Uso: python3 scripts/dibujar_fondos.py            # todos (necesita numpy y Pillow)
     python3 scripts/dibujar_fondos.py ondas-ash  # solo uno

Si cambias un dibujo, cámbiale también el nombre al archivo: los celulares guardan la copia y no la vuelven a pedir.
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ANCHO, ALTO = 786, 1704  # un celular de 393 × 852 al doble
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'fondos')
# oscuros: color del fondo (el del tema o algo más oscuro), luz principal y luz cálida
# claros: color del fondo, luz, tono de la tabla y sombra entre tablas
OSCUROS = {
    'charcoal': ('#191C22', '#5C7FAE', '#C98436'),
    'wood': ('#171513', '#8A6E57', '#C98436'),  # sin azul (Francois 2026-12-30)
    'dark': ('#1A110B', '#B4752F', '#E09A42'),
    'forest': ('#0F1C16', '#5E9670', '#B79A45'),
}
CLAROS = {
    'light': ('#F3E4D0', '#FFFAF2', '#D9A978', '#A87446'),
    'ash': ('#E9E6DB', '#FDFCF7', '#CDBF9F', '#A79E82'),
}

# listones: tabla, tabla rojiza, ranura, luz de arriba y su reflejo dentro de la ranura
MADERAS = {
    'charcoal': ('#38251B', '#422416', '#050405', '#CE7E4A', '#60200A'),
    'dark': ('#46290F', '#50260F', '#0A0502', '#EBA04A', '#6E300A'),
    'forest': ('#26322A', '#2F3424', '#040705', '#B9B470', '#2C3814'),
    'light': ('#EAD4B4', '#ECCEA9', '#D2B28A', '#FFF8EA', None),
    'ash': ('#E8E4D7', '#E8DFCC', '#D0CAB7', '#FFFEF9', None),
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


def fibra(azar, alto, ancho, ancho_total=ANCHO):
    """Ruido estirado: la fibra de la madera."""
    a = azar.standard_normal((ALTO, ancho_total))
    fy, fx = np.fft.fftfreq(ALTO)[:, None], np.fft.rfftfreq(ancho_total)[None]
    a = np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * np.pi ** 2 * ((alto * fy) ** 2 + (ancho * fx) ** 2)), a.shape)
    return a / a.std()


def listones(tema):
    """Tablas finas y parejas, veta apenas marcada y una luz suave que baja desde arriba."""
    paso, ranura, azar, lado = 43, .24, np.random.default_rng(3), 1400
    n, u = np.floor(x / paso).astype(int) % 97, (x / paso) % 1
    # una plancha grande de madera; cada tabla se corta de un lugar distinto
    onda = fibra(azar, 170, 16, lado) * 7 + fibra(azar, 420, 40, lado) * 13
    px = np.arange(lado)[None]
    anillos = np.sin((px + onda) * .42) + .5 * np.sin((px + onda * 1.25) * .93 + 1)
    hebra, fina, poros = fibra(azar, 70, .8, lado), fibra(azar, 16, .6, lado), np.clip(-fibra(azar, 9, .55, lado) - 1.5, 0, 2)
    corte_x, corte_y = azar.integers(0, 1300, 97)[n], azar.integers(0, ALTO, 97)[n]
    fila, col = ((y + corte_y) % ALTO).astype(int), ((u * paso + corte_x) % lado).astype(int)
    tono, rojo = azar.uniform(-1, 1, 97)[n], azar.uniform(-1, 1, 97)[n]
    veta = .085 * anillos[fila, col] + .07 * hebra[fila, col] + .05 * fina[fila, col] - .16 * poros[fila, col]
    borde = 1.6 / paso
    cara = suave(0, borde, u) * (1 - suave(1 - ranura - borde, 1 - ranura, u))
    forma = 1.10 - .26 * np.clip(u / (1 - ranura), 0, 1) + .121 * np.exp(-(u / (2.2 / paso)) ** 2)
    tabla, rojiza, hueco, luz = map(color, MADERAS[tema][:4])
    base = tabla + (rojiza - tabla) * (.5 + .5 * rojo)[..., None]
    # la luz: fuerte arriba, se apaga antes de la mitad y es un poco más ancha hacia la derecha
    cae, largo = np.exp(-((Y + .03) / .20) ** 1.15), np.exp(-(Y + .03) / .36)
    ancho = .62 + .38 * np.exp(-((X - .60) / .62) ** 2)
    if tema in CLAROS:  # la madera clara no se apaga: la luz la aclara y la ranura es solo una sombra
        madera = base * (1 + (.22 * veta + .035 * tono + .30 * (forma - 1)))[..., None]
        o = hueco * (1 - cara[..., None]) + madera * cara[..., None]
        return o + (luz - o) * np.clip(.16 + (.50 * cae + .16 * largo) * ancho, 0, 1)[..., None]
    reflejo = color(MADERAS[tema][4])
    madera = base * ((1 + .30 * veta + .13 * tono) * forma)[..., None]
    fondo = hueco + .5 * color('#180702') * np.exp(-((u - (1 - ranura)) / .10) ** 2)[..., None]
    fondo = fondo * .55 + base * .189
    o = (fondo * (1 - cara[..., None]) + madera * cara[..., None]) * (.22 + .42 * largo * ancho)[..., None]
    o = o + luz * (cara * forma * (.22 * cae + .06 * largo) * ancho)[..., None]
    return o + reflejo * ((1 - cara) * .165 * cae * ancho)[..., None]


def ondas(tema):
    f = Y * 8.2 + .95 * np.sin(X * 2.3 + Y * 2.6 + .4) + .35 * np.sin(X * 4.1 - Y * 4.4 + 1.7) + 1.3 * X
    u = f % 1
    canto, cara = np.exp(-((u - .025) / .03) ** 2), (1 - u) ** 1.4
    veta = 1 + .06 * fibra(np.random.default_rng(5), 1.0, 70)
    luz = foco(.88, .02, .85, .46, 1.5)
    calida = foco(.55, .16, .80, .36, 1.6) * .55 + foco(.05, .98, .95, .42, 1.6)
    hondo = np.exp(-((1 - u) / .13) ** 2)
    return tenir({
        'brillo': (cara * .70 + canto * .40) * veta * (.05 + .30 * luz), 'calido': (cara * .8 + canto * .5) * veta * .27 * calida,
        'sombra': hondo * .55 + u * .12,
        'tabla': .06 + .26 * u + .5 * (veta - 1), 'canto': hondo * .30, 'luz': np.clip(luz * .8 + canto * .5, 0, 1),
    }, tema)


def suaves(tema):
    """Los mismos listones, fuera de foco: van detrás de la sesión, donde las tarjetas no pueden llevar desenfoque (Francois 2026-12-30)."""
    i = Image.fromarray(np.clip(listones('charcoal' if tema == 'wood' else tema), 0, 255).astype('uint8'))
    return np.asarray(i.filter(ImageFilter.GaussianBlur(13))).astype(float)


def tenir(d, tema):
    """Le pone los colores del tema a un dibujo hecho por capas."""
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
    return o


def guardar(o, ruta):
    o = o + np.random.default_rng(7).standard_normal((ALTO, ANCHO, 1)) * .7  # un grano mínimo, para que no se vean franjas
    Image.fromarray(np.clip(o, 0, 255).astype('uint8')).save(ruta, quality=93, method=6)


DIBUJOS = {'tablillas': listones, 'ondas': ondas, 'suaves': suaves}  # nombre del archivo → dibujo («listones» fue el primer dibujo publicado)

if __name__ == '__main__':
    pedidos = sys.argv[1:] or [f'{n}-{t}' for n in ('tablillas', 'ondas') for t in (*OSCUROS, *CLAROS) if (n, t) != ('tablillas', 'wood')] + ['suaves-wood']  # Wood usa los listones de Carbón
    os.makedirs(SALIDA, exist_ok=True)
    for p in pedidos:
        nombre, tema = p.split('-')
        ruta = os.path.join(SALIDA, p + '.webp')
        guardar(DIBUJOS[nombre](tema), ruta)
        print(f'{p}: {os.path.getsize(ruta) // 1024} KB')
