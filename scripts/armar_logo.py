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
FONDO = (9, 9, 9)  # el fondo casi negro de las imágenes originales
# Zonas de cada imagen (izquierda, arriba, derecha, abajo)
BUSTO = (270, 480, 880, 1035)  # la escultura dentro de logo-oficial.jpg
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


def cortar_ood(wood):
    """Vuelve a dibujar «ood» con cortes como el de la W (Franco, 2026-12-28): un tajo recto, sin puntas, ancho abajo a
    la izquierda y angosto arriba a la derecha. Las letras conservan su lugar y su grosor; la W queda como en la imagen."""
    n = 8  # se dibuja más grande y se achica, para que los bordes queden suaves
    alfa = wood.getchannel("A")
    capa = Image.new("L", (alfa.width * n, alfa.height * n), 0)
    d = ImageDraw.Draw(capa)

    def forma(dibujar, puntos, color):
        dibujar([tuple(round(v * n) for v in p) for p in puntos], fill=color)

    medio = 193.5
    for cx in (399.7, 577.0, 754.7):
        forma(d.ellipse, [(cx - 77.7, medio - 79.7), (cx + 77.7, medio + 79.7)], 255)
        forma(d.ellipse, [(cx - 49.5, medio - 53.5), (cx + 49.5, medio + 53.5)], 0)
    forma(d.rectangle, [(828.3, 0), (alfa.width, alfa.height)], 0)
    forma(d.rectangle, [(799.7, 20.8), (828.3, 269.5)], 255)
    # Mismas medidas que el tajo de la W: sube 0,55 por cada punto que avanza y se angosta de 18 a 5.
    for cx in (399.7, 577.0, 754.7):
        izq, der, y = cx - 84, cx + 84, lambda x: medio - .55 * (x - cx)
        forma(d.polygon, [(izq, y(izq) - 9.5), (der, y(der) - 2.5), (der, y(der) + 2.5), (izq, y(izq) + 9.5)], 0)
    ood = capa.resize(alfa.size, Image.LANCZOS)
    for x, y in ((335, 0), (312, 108)):  # todo lo que queda a la derecha de la W, que arriba es más ancha
        alfa.paste(ood.crop((x, y, *alfa.size)), (x, y))
    lisa = Image.new("RGBA", wood.size, (255, 255, 255, 0))
    lisa.putalpha(alfa)
    return lisa


def ajustar(im, ancho=None, alto=None):
    e = ancho / im.width if ancho else alto / im.height
    return im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS)


def en_cuadro(im, lado, parte, fondo=None):
    """La escultura al centro de un cuadrado; `parte` es cuánto del ancho ocupa."""
    cuadro = Image.new("RGBA", (lado, lado), (*fondo, 255) if fondo else (0, 0, 0, 0))
    chica = ajustar(im, ancho=round(lado * parte))
    cuadro.alpha_composite(chica, ((lado - chica.width) // 2, (lado - chica.height) // 2))
    return cuadro.convert("RGB") if fondo else cuadro


def guardar_capas(nombre, madera, wood, alto):
    """Guarda un logo en dos capas del mismo tamaño: la madera y Wood, que es una máscara: la app la pinta de blanco,
    como en la imagen, o de tinta en los temas claros."""
    caja = Image.alpha_composite(madera, wood).getchannel("A").getbbox()
    madera, wood = (ajustar(x.crop(caja), alto=alto) for x in (madera, wood))
    madera.save(ICONOS / f"{nombre}-madera.webp", quality=92, method=6)
    mascara = Image.new("RGBA", wood.size, (255, 255, 255, 0))
    mascara.putalpha(wood.getchannel("A"))
    mascara.save(ICONOS / f"{nombre}-wood.png", optimize=True)
    print(f"{nombre}: {madera.width} / {madera.height} (es su aspect-ratio en app/index.html)")


def main():
    original = Image.open(OFICIAL / "logo-oficial.jpg").convert("RGB")
    escultura = recortar(Image.open(OFICIAL / "escultura-oficial.jpg").convert("RGB"), ESCULTURA, 18, 130, maciza=True)
    escultura = escultura.crop(escultura.getchannel("A").getbbox())
    wood, gym = cortar_ood(recortar(original, WOOD, 20, 235)), recortar(original, GYM, 20, 130, maciza=True)
    busto = recortar(original, BUSTO, 18, 130, maciza=True)
    # El logo de lado (Inicio), con cada parte en el lugar exacto que tiene en la imagen.
    lado_madera, lado_wood = (Image.new("RGBA", original.size, (0, 0, 0, 0)) for _ in range(2))
    lado_madera.paste(busto, BUSTO[:2])
    lado_madera.paste(gym, GYM[:2])
    lado_wood.paste(wood, WOOD[:2])
    guardar_capas("logo", lado_madera, lado_wood, 240)
    completo = Image.new("RGBA", original.size, (*FONDO, 255))
    for capa in (lado_madera, lado_wood):
        completo.alpha_composite(capa)
    completo.convert("RGB").save(OFICIAL / "logo-final.png", optimize=True)

    # El logo apilado (Entrar y Crear cuenta): la misma escultura arriba y el mismo nombre abajo, al centro.
    nombre = Image.alpha_composite(lado_madera, lado_wood)
    nombre.paste((0, 0, 0, 0), BUSTO)
    letras = nombre.getchannel("A").getbbox()
    chico = busto.crop(busto.getchannel("A").getbbox())
    ancho = letras[2] - letras[0]
    escultura_grande = ajustar(chico, ancho=round(ancho * .56))
    alto = escultura_grande.height + round(ancho * .07)
    apilado_madera, apilado_wood = (Image.new("RGBA", (ancho, alto + letras[3] - letras[1]), (0, 0, 0, 0)) for _ in range(2))
    apilado_madera.paste(escultura_grande, ((ancho - escultura_grande.width) // 2, 0))
    apilado_madera.paste(gym, (GYM[0] - letras[0], alto + GYM[1] - letras[1]), gym)
    apilado_wood.paste(wood, (WOOD[0] - letras[0], alto + WOOD[1] - letras[1]), wood)
    guardar_capas("logo-apilado", apilado_madera, apilado_wood, 360)

    for lado in (180, 192, 512):
        en_cuadro(escultura, lado, .84, FONDO).save(ICONOS / f"icono-{lado}.png", optimize=True)
    # Android recorta este en círculo: la escultura entera cabe en la zona segura (80 % del centro).
    en_cuadro(escultura, 512, .60, FONDO).save(ICONOS / "icono-maskable-512.png", optimize=True)
    # la que pone Android arriba en una notificación: usa solo la forma, en blanco
    insignia = Image.new("RGBA", escultura.size, (255, 255, 255, 0)); insignia.putalpha(escultura.getchannel("A"))
    en_cuadro(insignia, 96, .94).save(ICONOS / "insignia.png", optimize=True)
    en_cuadro(escultura, 256, 1).save(ICONOS / "favicon.ico", sizes=[(n, n) for n in (16, 24, 32, 48, 64, 256)])
    escultura.save(OFICIAL / "escultura-transparente.png", optimize=True)
    en_cuadro(escultura, 1024, .84, FONDO).save(OFICIAL / "icono-oscuro-1024.png", optimize=True)


if __name__ == "__main__":
    main()
