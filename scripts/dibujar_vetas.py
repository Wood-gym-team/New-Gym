#!/usr/bin/env python3
"""Dibuja los fondos de veta del acabado Vidrio: Tronco suave (el que viene puesto, 2026-12-31), Woodgym y Tronco intenso (Francois 2026-12-30).

Todo sale de fórmulas, sin fotos de nadie: fibras que siguen un flujo, relieve y una luz que cae por la derecha, para que el
logo (arriba a la izquierda) se lea. Deja en app/fondos/ dos .webp por dibujo y color: el normal y el «-foco», fuera de
foco, que va detrás de la sesión, donde las tarjetas no llevan desenfoque.

Uso: python3 scripts/dibujar_vetas.py                # todos (necesita numpy, scipy y Pillow; tarda como un minuto)
     python3 scripts/dibujar_vetas.py miel tronco    # solo esos dibujos

Si cambias un dibujo ya publicado, cámbiale también el nombre al archivo: los celulares guardan la copia y no la vuelven a pedir.
"""
import os, sys
import numpy as np
from numpy.fft import fftfreq, irfft2, rfft2, rfftfreq
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image, ImageFilter

ANCHO, ALTO = 786, 1704  # un celular de 393 × 852 al doble
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'fondos')
# de la sombra a la luz. Wood lleva los tres colores que eligió Francois: #2C0F00, #9C3F06 y #F39D4A
COLORES = {
    'wood': ['#070302', '#2C0F00', '#5E2503', '#9C3F06', '#CC6E28', '#F39D4A', '#F8C689'],
    'charcoal': ['#050608', '#14171C', '#2A2F38', '#474F5B', '#7A8492', '#AAB3BF', '#D5DAE0'],
    'dark': ['#0A0503', '#24140A', '#4A2B14', '#7A4C24', '#A9743F', '#D6A468', '#F0D0A0'],
    'forest': ['#040806', '#0F1E16', '#1F3A2A', '#376048', '#6B8F63', '#B5B877', '#DCD9A8'],
    'light': ['#B98A58', '#D2A878', '#E2C096', '#EDD3B0', '#F5E3C9', '#FBF0DF', '#FFF9EF'],
    'ash': ['#A9A689', '#C2BFA5', '#D3D1BB', '#E0DECC', '#EAE8DA', '#F3F2E8', '#FBFAF4'],
}
CLAROS = ('light', 'ash')

Y, X = np.mgrid[0:ALTO, 0:ANCHO].astype('f4')
x, y = X / ANCHO, Y / ANCHO


def ruido(semilla, sx, sy=None):
    """Manchas suaves de tamaño sx × sy píxeles."""
    sy, m = sy or sx, 200
    n = np.random.default_rng(semilla).standard_normal((ALTO + 2 * m, ANCHO + 2 * m))
    fy, fx = fftfreq(n.shape[0])[:, None], rfftfreq(n.shape[1])[None]
    n = irfft2(rfft2(n) * np.exp(-2 * np.pi ** 2 * ((sy * fy) ** 2 + (sx * fx) ** 2)), n.shape)[m:-m, m:-m]
    return (n / n.std()).astype('f4')


def fibras(h, n, largo, paso=1.5):
    """Estira el ruido n a lo largo de las curvas de h: así corre la fibra de la madera."""
    gy, gx = np.gradient(h)
    m = np.hypot(gx, gy) + 1e-9
    vx, vy, s = -gy / m, gx / m, n.copy()
    for sentido in (1, -1):
        px, py = X.copy(), Y.copy()
        for _ in range(largo):
            a = map_coordinates(vx, [py, px], order=1, mode='nearest')
            b = map_coordinates(vy, [py, px], order=1, mode='nearest')
            px += sentido * paso * a
            py += sentido * paso * b
            s += map_coordinates(n, [py, px], order=1, mode='reflect')
    s -= gaussian_filter(s, 14)
    return s / s.std()


def franjas(h, semilla, cuantas):
    """Tono de cada franja a lo ancho de la veta, de 0 a 1."""
    r = np.random.default_rng(semilla).random(6000)
    t = h * cuantas + 3000
    i = np.floor(t).astype(int)
    s = t - i
    s = s * s * (3 - 2 * s)
    return r[i] * (1 - s) + r[i + 1] * s


def foco(cx, cy, rx, ry, giro=0):
    dx, dy, a = x - cx, y - cy, np.radians(giro)
    return np.exp(-((dx * np.cos(a) + dy * np.sin(a)) / rx) ** 2 - ((-dx * np.sin(a) + dy * np.cos(a)) / ry) ** 2)


def relieve(z, hacia, alto):
    gy, gx = np.gradient(z)
    a, e = np.radians(hacia), np.radians(alto)
    n = 1 / np.sqrt(gx * gx + gy * gy + 1)
    return .25 + .75 * np.clip((-gx * np.cos(a) * np.cos(e) - gy * np.sin(a) * np.cos(e) + np.sin(e)) * n, 0, None) / np.sin(e)


def miel():
    """Casi solo la luz: un degradado con la veta apenas insinuada."""
    h = 1.1 * x + .10 * np.sin(2.1 * y + .5) + .05 * ruido(31, 150, 260)
    f, f2 = fibras(h, ruido(32, .9), 70), fibras(h, ruido(33, 3), 90)
    return (.05 + .95 * foco(1.02, .30, .62, .72, -30) + .30 * foco(-.05, 1.75, .62, .42, -20)) * (.78 + .10 * (franjas(h, 3, 16) - .5) + .022 * f + .03 * f2)


def tronco():
    """Tronco esculpido: fibras finas que rodean los nudos."""
    h = 1.15 * x + .09 * np.sin(2.3 * y + .2)
    for cx, cy, s, k in ((.80, .55, .25, .27), (.20, 1.25, .27, -.27), (.95, 1.75, .25, .22)):
        h = h + k * np.exp(-((x - cx) ** 2 + ((y - cy) * .55) ** 2) / (2 * s * s))
    h = h + .030 * ruido(31, 110, 170) + .004 * ruido(36, 20, 45)
    f, f2 = fibras(h, ruido(32, .8), 70), fibras(h, ruido(33, 2.2), 90)
    g2 = franjas(h + .003 * ruido(34, 14, 50), 8, 17)
    grieta = np.clip((.10 - g2) / .10, 0, 1) ** .8 * np.clip(.62 + .5 * ruido(37, 120, 200), 0, 1)
    z = 52 * ruido(35, 170, 330) + 34 * franjas(h, 3, 4.5) + 11 * g2 + .42 * f2 + .30 * f
    luz = relieve(gaussian_filter(z, .7), -150, 38)
    return (np.clip(.62 * luz, 0, 1.05) * (1 - .80 * gaussian_filter(grieta, 1.6)) + .026 * f + .018 * f2) * (.13 + .92 * foco(.86, .42, .56, .80, -18) + .38 * foco(.15, 1.5, .45, .55))


# archivo → dibujo, fuerza de la luz y de la veta en Wood, y en los demás temas
FONDOS = {'miel': (miel, (.70, 1), (.58, 1)), 'tronco': (tronco, (.52, .72), (.52, .72)), 'intenso': (tronco, (.72, .88), (.70, .88))}


def pintar(v, tema, luz, veta):
    base = gaussian_filter(v, 38)
    v = base + (v - base) * veta
    v = .42 + v * luz * 1.19 if tema in CLAROS else np.clip(v, 0, 1.2) * luz
    c = np.array([[int(k[i:i + 2], 16) for i in (1, 3, 5)] for k in COLORES[tema]]) / 255
    v, p = np.clip(v, 0, 1), np.linspace(0, 1, len(c))
    o = np.stack([np.interp(v, p, c[:, i] ** 2.2) for i in range(3)], -1) ** (1 / 2.2) * 255
    o += np.random.default_rng(1).normal(0, 1.2, (ALTO, ANCHO, 1))  # grano fino: sin él, el degradado se ve en escalones
    return Image.fromarray(np.clip(o, 0, 255).astype('uint8'))


if __name__ == '__main__':
    hechos = {}
    for nombre in sys.argv[1:] or FONDOS:
        dibujo, wood, otros = FONDOS[nombre]
        v = hechos[dibujo] if dibujo in hechos else hechos.setdefault(dibujo, dibujo())
        for tema in COLORES:
            i = pintar(v, tema, *(wood if tema == 'wood' else otros))
            i.save(os.path.join(SALIDA, f'{nombre}-{tema}.webp'), quality=94 if nombre == 'miel' else 88, method=6)
            lejos = i.filter(ImageFilter.GaussianBlur(14))
            (lejos if tema in CLAROS else lejos.point(lambda n: int(n * .8))).save(os.path.join(SALIDA, f'{nombre}-{tema}-foco.webp'), quality=88, method=6)
        print(nombre)
