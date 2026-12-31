#!/usr/bin/env python3
"""Arma lo que la pantalla de carga necesita para verse desde el primer cuadro (Francois, 2026-12-31: «ni un milisegundo… negro»).

    python3 scripts/armar_carga.py

1. Mete dentro de app/index.html, entre las marcas «carga-datos», el logo apilado y el fondo de Wood fuera de foco:
   así no hay que esperar ningún archivo. Córrelo si cambia el logo (después de armar_logo.py) o tronco-wood.
2. Dibuja en app/iconos/inicio/ la imagen que el iPhone muestra antes de abrir la app, una por tamaño de pantalla,
   igual al primer cuadro de la carga, y escribe sus <link>. El iPhone la elige al instalar: solo existe para Wood.
"""
import base64, io, os, re
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
APP = os.path.join(RAIZ, 'app')
FANTASMA = .3  # opacidad de la escultura en el primer cuadro: la misma de .carga-marca > .cf en index.html
# ancho, alto (puntos) y densidad de los iPhone con iOS 16 o más, sin repetir
IPHONES = [(440, 956, 3), (430, 932, 3), (428, 926, 3), (420, 912, 3), (414, 896, 3), (414, 896, 2), (414, 736, 3),
           (402, 874, 3), (393, 852, 3), (390, 844, 3), (375, 812, 3), (375, 667, 2)]


def dato(b, tipo='webp'):
    return f'url(data:image/{tipo};base64,{base64.b64encode(b).decode()})'


def webp(im, **k):
    b = io.BytesIO(); im.save(b, 'webp', method=6, **k); return b.getvalue()


def entre(h, nombre, texto):
    a, z = f'<!-- {nombre} -->', f'<!-- /{nombre} -->'
    assert h.count(a) == h.count(z) == 1, nombre
    return h[:h.index(a) + len(a)] + '\n' + texto + '\n' + h[h.index(z):]


def main():
    madera = Image.open(f'{APP}/iconos/logo-apilado-madera.webp').convert('RGBA')
    letras = Image.open(f'{APP}/iconos/logo-apilado-wood.png').convert('RGBA')
    foco = open(f'{APP}/fondos/tronco-wood-foco.webp', 'rb').read()
    ruta = f'{APP}/index.html'
    h = open(ruta, encoding='utf8').read()
    h = entre(h, 'carga-datos', '<style>:root { --logo-m: ' + dato(webp(madera, quality=88)) + '; --logo-w: '
              + dato(webp(letras, lossless=True)) + '; --fondo-wood: ' + dato(foco) + '; }</style>')

    os.makedirs(f'{APP}/iconos/inicio', exist_ok=True)
    fondo, links = Image.open(f'{APP}/fondos/tronco-wood.webp').convert('RGB'), []
    figura = madera.crop((0, 0, madera.width, round(madera.height * .67)))
    for w, a, d in IPHONES:
        W, A = w * d, a * d
        e = max(W / fondo.width, A / fondo.height)  # cover, centro y arriba
        im = fondo.resize((round(fondo.width * e), round(fondo.height * e)), Image.LANCZOS)
        x = (im.width - W) // 2
        im = im.crop((x, 0, x + W, A))
        alto = max(132, min(176, .23 * (a - 20))) * d
        f = figura.resize((round(alto * madera.width / madera.height), round(alto * .67)), Image.LANCZOS)
        im.paste(f, ((W - f.width) // 2, round((A - alto) / 2)), f.getchannel('A').point(lambda v: round(v * FANTASMA)))
        im.save(f'{APP}/iconos/inicio/{W}x{A}.jpg', quality=84, optimize=True, progressive=False)
        links.append(f'<link rel="apple-touch-startup-image" href="iconos/inicio/{W}x{A}.jpg" media="(device-width: {w}px) and '
                     f'(device-height: {a}px) and (-webkit-device-pixel-ratio: {d}) and (orientation: portrait)">')
    open(ruta, 'w', encoding='utf8').write(entre(h, 'carga-iphone', '\n'.join(links)))


if __name__ == '__main__':
    main()
