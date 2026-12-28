#!/usr/bin/env python3
"""Arma los íconos y el nombre de la app a partir del logo oficial (Franco, 2026-12-28).

    python3 scripts/armar_logo.py

Lee de disenos/logo/oficial/ la escultura (escultura-oficial.jpg) y el nombre (logo-oficial.jpg), los recorta (el
fondo casi negro pasa a transparente) y escribe los archivos de app/iconos/ y disenos/logo/oficial/. Necesita Pillow y numpy.
Si cambia el dibujo, sube también el ?v= de los íconos en app/manifest.webmanifest y app/index.html: con la
misma dirección, Chrome no cambia el ícono de quien ya instaló la app.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
OFICIAL = RAIZ / "disenos/logo/oficial"
ICONOS = RAIZ / "app/iconos"
FONDO = (25, 25, 25)  # el mismo fondo oscuro que ya tenía el ícono
# Zonas de cada imagen (izquierda, arriba, derecha, abajo)
ESCULTURA = (330, 400, 1720, 1660)
WOOD = (915, 590, 1760, 950)
GYM = (1760, 590, 2415, 950)


def recortar(original, zona, desde, hasta, maciza=False):
    """Saca el fondo según el canal rojo: el fondo no pasa de 15 y la madera parte cerca de 90.

    `maciza`: las sombras de adentro (bajo el mentón, bajo los brazos) no son fondo y quedan opacas.
    """
    rgb = np.asarray(original.crop(zona)).astype(np.float32)
    alfa = np.clip((rgb[..., 0] - desde) / (hasta - desde), 0, 1)
    if maciza:
        afuera = Image.fromarray(np.where(alfa < .06, 255, 0).astype(np.uint8)).copy()  # sin copy() no se deja pintar
        ImageDraw.floodfill(afuera, (0, 0), 128)
        afuera = Image.fromarray(np.where(np.asarray(afuera) == 128, 255, 0).astype(np.uint8))
        borde = np.asarray(afuera.filter(ImageFilter.MaxFilter(5))) > 0
        alfa[~borde] = 1
    # El borde toma el color de la madera de al lado; si no, queda un filo negro sobre los fondos claros.
    firme = alfa >= 1
    for _ in range(6):
        suma, cuantos = np.zeros_like(rgb), np.zeros(alfa.shape, np.float32)
        for eje, paso in ((0, 1), (0, -1), (1, 1), (1, -1)):
            vecino = np.roll(firme, paso, eje)
            suma += np.roll(rgb, paso, eje) * vecino[..., None]
            cuantos += vecino
        nuevos = ~firme & (cuantos > 0)
        rgb[nuevos] = suma[nuevos] / cuantos[nuevos][:, None]
        firme |= nuevos
    return Image.fromarray(np.dstack([rgb, alfa * 255]).round().astype(np.uint8), "RGBA")


def ajustar(im, ancho=None, alto=None):
    e = ancho / im.width if ancho else alto / im.height
    return im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS)


def en_cuadro(im, lado, parte, fondo=None):
    """La escultura al centro de un cuadrado; `parte` es cuánto del ancho ocupa."""
    cuadro = Image.new("RGBA", (lado, lado), (*fondo, 255) if fondo else (0, 0, 0, 0))
    chica = ajustar(im, ancho=round(lado * parte))
    cuadro.alpha_composite(chica, ((lado - chica.width) // 2, (lado - chica.height) // 2))
    return cuadro.convert("RGB") if fondo else cuadro


def main():
    original = Image.open(OFICIAL / "logo-oficial.jpg").convert("RGB")
    escultura = recortar(Image.open(OFICIAL / "escultura-oficial.jpg").convert("RGB"), ESCULTURA, 18, 130, maciza=True)
    escultura = escultura.crop(escultura.getchannel("A").getbbox())
    wood, gym = recortar(original, WOOD, 20, 235), recortar(original, GYM, 20, 130, maciza=True)
    # Las dos partes del nombre comparten arriba y abajo, para que las letras queden a la misma altura.
    cajas = [x.getchannel("A").getbbox() for x in (wood, gym)]
    arriba, abajo = min(c[1] for c in cajas), max(c[3] for c in cajas)
    wood, gym = (x.crop((c[0], arriba, c[2], abajo)) for x, c in zip((wood, gym), cajas))

    for lado in (180, 192, 512):
        en_cuadro(escultura, lado, .84, FONDO).save(ICONOS / f"icono-{lado}.png", optimize=True)
    # Android recorta este en círculo: la escultura entera cabe en la zona segura (80 % del centro).
    en_cuadro(escultura, 512, .60, FONDO).save(ICONOS / "icono-maskable-512.png", optimize=True)
    en_cuadro(escultura, 256, 1).save(ICONOS / "favicon.ico", sizes=[(n, n) for n in (16, 24, 32, 48, 64, 256)])
    ajustar(escultura, alto=216).save(ICONOS / "logo.webp", quality=90, method=6)

    # Wood es una máscara: la app la pinta con el color del texto de cada tema. Gym lleva su madera.
    chica = ajustar(wood, alto=112)
    mascara = Image.new("RGBA", chica.size, (255, 255, 255, 0))
    mascara.putalpha(chica.getchannel("A"))
    mascara.save(ICONOS / "marca-wood.png", optimize=True)
    ajustar(gym, alto=112).save(ICONOS / "marca-gym.webp", quality=90, method=6)

    escultura.save(OFICIAL / "escultura-transparente.png", optimize=True)
    en_cuadro(escultura, 1024, .84, FONDO).save(OFICIAL / "icono-oscuro-1024.png", optimize=True)
    for f in ("marca-wood.png", "marca-gym.webp", "logo.webp"):
        print(f, Image.open(ICONOS / f).size)


if __name__ == "__main__":
    main()
